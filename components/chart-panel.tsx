'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Radio } from 'lucide-react';
import { useTickerStream } from '@orderly.network/hooks';
import type { IChartApi, ISeriesApi, CandlestickData, HistogramData, Time } from 'lightweight-charts';

interface ChartPanelProps {
  symbol: string;
  currentPrice: number;
}

const TIMEFRAMES = ['1m', '5m', '15m', '1h', '4h', '1d'] as const;
type Timeframe = typeof TIMEFRAMES[number];

export function ChartPanel({ symbol, currentPrice }: ChartPanelProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>('1h');
  const [ohlcStats, setOhlcStats] = useState<{ open: number; high: number; low: number; close: number } | null>(null);
  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);

  // Live Orderly WebSocket Ticker
  const ticker = useTickerStream(symbol);
  const livePrice = ticker?.mark_price ?? ticker?.['24h_close'] ?? currentPrice;

  // Generate realistic historical candlestick & volume dataset for the timeframe
  const initialChartData = useMemo(() => {
    const candles: CandlestickData<Time>[] = [];
    const volumes: HistogramData<Time>[] = [];
    const count = 120;
    const nowSec = Math.floor(Date.now() / 1000);
    const intervalSec =
      timeframe === '1m' ? 60 :
      timeframe === '5m' ? 300 :
      timeframe === '15m' ? 900 :
      timeframe === '1h' ? 3600 :
      timeframe === '4h' ? 14400 : 86400;

    let price = (currentPrice || 100000) * 0.96;
    const volatility = (currentPrice || 100000) * 0.006;

    for (let i = count; i >= 1; i--) {
      const time = (nowSec - i * intervalSec) as Time;
      const trend = Math.sin(i * 0.25) * volatility * 0.5;
      const noise = (Math.random() - 0.48) * volatility;
      const open = price;
      const close = price + trend + noise;
      const high = Math.max(open, close) + Math.random() * volatility * 0.6;
      const low = Math.min(open, close) - Math.random() * volatility * 0.6;
      const isUp = close >= open;

      candles.push({
        time,
        open: Number(open.toFixed(2)),
        high: Number(high.toFixed(2)),
        low: Number(low.toFixed(2)),
        close: Number(close.toFixed(2)),
      });

      volumes.push({
        time,
        value: Math.floor(Math.random() * 80 + 20) * (currentPrice > 1000 ? 1 : 20),
        color: isUp ? 'rgba(0, 192, 118, 0.35)' : 'rgba(241, 70, 93, 0.35)',
      });

      price = close;
    }

    if (candles.length > 0) {
      const last = candles[candles.length - 1];
      last.close = Number(livePrice.toFixed(2));
      last.high = Math.max(last.high, last.close);
      last.low = Math.min(last.low, last.close);
    }

    return { candles, volumes };
  }, [symbol, currentPrice, timeframe, livePrice]);

  // Initialize TradingView Lightweight Chart (Coinbase Slate Theme)
  useEffect(() => {
    if (!chartContainerRef.current) return;

    let isMounted = true;

    import('lightweight-charts').then(({ createChart, CandlestickSeries, HistogramSeries, ColorType }) => {
      if (!chartContainerRef.current || !isMounted) return;

      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }

      const chart = createChart(chartContainerRef.current, {
        width: chartContainerRef.current.clientWidth,
        height: chartContainerRef.current.clientHeight || 450,
        layout: {
          background: { type: ColorType.Solid, color: '#11151f' },
          textColor: '#8a919e',
          fontSize: 11,
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        },
        grid: {
          vertLines: { color: 'rgba(255, 255, 255, 0.04)' },
          horzLines: { color: 'rgba(255, 255, 255, 0.04)' },
        },
        crosshair: {
          vertLine: {
            color: '#0052ff',
            width: 1,
            style: 2,
            labelBackgroundColor: '#0052ff',
          },
          horzLine: {
            color: '#0052ff',
            width: 1,
            style: 2,
            labelBackgroundColor: '#0052ff',
          },
        },
        rightPriceScale: {
          borderColor: 'rgba(255, 255, 255, 0.08)',
          scaleMargins: {
            top: 0.1,
            bottom: 0.2,
          },
        },
        timeScale: {
          borderColor: 'rgba(255, 255, 255, 0.08)',
          timeVisible: true,
          secondsVisible: false,
        },
      });

      // Candlesticks with Coinbase Forest Green & Crimson Red
      const candleSeries = chart.addSeries(CandlestickSeries, {
        upColor: '#00C076',
        downColor: '#F1465D',
        borderVisible: false,
        wickUpColor: '#00C076',
        wickDownColor: '#F1465D',
      });

      // Volume Series
      const volumeSeries = chart.addSeries(HistogramSeries, {
        priceFormat: {
          type: 'volume',
        },
        priceScaleId: '',
      });

      volumeSeries.priceScale().applyOptions({
        scaleMargins: {
          top: 0.8,
          bottom: 0,
        },
      });

      candleSeries.setData(initialChartData.candles);
      volumeSeries.setData(initialChartData.volumes);

      chart.subscribeCrosshairMove((param) => {
        if (!param.time || !param.seriesData) {
          const lastCandle = initialChartData.candles[initialChartData.candles.length - 1];
          if (lastCandle) {
            setOhlcStats({
              open: lastCandle.open,
              high: lastCandle.high,
              low: lastCandle.low,
              close: lastCandle.close,
            });
          }
          return;
        }

        const candleData = param.seriesData.get(candleSeries) as CandlestickData<Time> | undefined;
        if (candleData) {
          setOhlcStats({
            open: candleData.open,
            high: candleData.high,
            low: candleData.low,
            close: candleData.close,
          });
        }
      });

      chartRef.current = chart;
      candleSeriesRef.current = candleSeries;
      volumeSeriesRef.current = volumeSeries;

      if (initialChartData.candles.length > 0) {
        const last = initialChartData.candles[initialChartData.candles.length - 1];
        setOhlcStats({ open: last.open, high: last.high, low: last.low, close: last.close });
      }

      chart.timeScale().fitContent();
    });

    const handleResize = () => {
      if (chartContainerRef.current && chartRef.current) {
        chartRef.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
          height: chartContainerRef.current.clientHeight,
        });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      isMounted = false;
      window.removeEventListener('resize', handleResize);
      if (chartRef.current) {
        chartRef.current.remove();
        chartRef.current = null;
      }
    };
  }, [initialChartData]);

  // Live Price tick
  useEffect(() => {
    if (candleSeriesRef.current && initialChartData.candles.length > 0) {
      const lastCandle = initialChartData.candles[initialChartData.candles.length - 1];
      const updatedCandle: CandlestickData<Time> = {
        time: lastCandle.time,
        open: lastCandle.open,
        high: Math.max(lastCandle.high, livePrice),
        low: Math.min(lastCandle.low, livePrice),
        close: Number(livePrice.toFixed(2)),
      };
      candleSeriesRef.current.update(updatedCandle);
      setOhlcStats({
        open: updatedCandle.open,
        high: updatedCandle.high,
        low: updatedCandle.low,
        close: updatedCandle.close,
      });
    }
  }, [livePrice, initialChartData]);

  return (
    <div className="cb-chart-card">
      <div className="cb-chart-header">
        <div className="cb-tf-group">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`cb-tf-pill ${timeframe === tf ? 'active' : ''}`}
            >
              {tf}
            </button>
          ))}
        </div>

        {ohlcStats && (
          <div className="cb-ohlc-stats">
            <span>O <b className={ohlcStats.close >= ohlcStats.open ? 'text-green' : 'text-red'}>{ohlcStats.open.toLocaleString(undefined, { minimumFractionDigits: 2 })}</b></span>
            <span>H <b>{ohlcStats.high.toLocaleString(undefined, { minimumFractionDigits: 2 })}</b></span>
            <span>L <b>{ohlcStats.low.toLocaleString(undefined, { minimumFractionDigits: 2 })}</b></span>
            <span>C <b className={ohlcStats.close >= ohlcStats.open ? 'text-green' : 'text-red'}>{ohlcStats.close.toLocaleString(undefined, { minimumFractionDigits: 2 })}</b></span>
          </div>
        )}

        <div className="cb-live-indicator">
          <Radio size={12} className="text-green live-pulse" />
          <span>TRADINGVIEW · LIVE</span>
        </div>
      </div>

      <div ref={chartContainerRef} className="cb-canvas-container" style={{ minHeight: '440px', width: '100%' }} />
    </div>
  );
}
