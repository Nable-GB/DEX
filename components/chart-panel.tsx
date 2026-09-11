'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Radio, Activity } from 'lucide-react';
import { useTickerStream } from '@orderly.network/hooks';
import type { IChartApi, ISeriesApi, CandlestickData, HistogramData, LineData, Time } from 'lightweight-charts';
import { sounds } from '@/lib/sound-effects';
import { normalizeKlines } from '@/lib/dex/klines';
import { useOrderlyKlines } from '@/hooks/use-orderly-klines';

interface ChartPanelProps {
  symbol: string;
  currentPrice: number;
}

const TIMEFRAMES = ['1m', '5m', '15m', '1h', '4h', '1d'] as const;
type Timeframe = typeof TIMEFRAMES[number];

function calculateSMA(candles: CandlestickData<Time>[], period: number): LineData<Time>[] {
  const result: LineData<Time>[] = [];
  for (let i = period - 1; i < candles.length; i++) {
    let sum = 0;
    for (let j = 0; j < period; j++) {
      sum += candles[i - j].close;
    }
    result.push({
      time: candles[i].time,
      value: Number((sum / period).toFixed(2)),
    });
  }
  return result;
}

export function ChartPanel({ symbol, currentPrice }: ChartPanelProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>('1h');
  const [showMA7, setShowMA7] = useState<boolean>(true);
  const [showMA25, setShowMA25] = useState<boolean>(true);
  const [showMA99, setShowMA99] = useState<boolean>(false);

  const [ohlcStats, setOhlcStats] = useState<{ open: number; high: number; low: number; close: number } | null>(null);
  const [maValues, setMaValues] = useState<{ ma7?: number; ma25?: number; ma99?: number }>({});

  const chartContainerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);
  const ma7SeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const ma25SeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const ma99SeriesRef = useRef<ISeriesApi<'Line'> | null>(null);

  // Live Orderly WebSocket Ticker
  const ticker = useTickerStream(symbol);
  const livePrice = ticker?.mark_price ?? ticker?.['24h_close'] ?? currentPrice;

  const { data: klinePayload, error: klineError, isLoading: klineLoading } = useOrderlyKlines(symbol, timeframe);

  // Only live Orderly history is rendered. Missing history remains an explicit empty state.
  const initialChartData = useMemo(() => {
    const rows = normalizeKlines(klinePayload);
    const candles: CandlestickData<Time>[] = rows.map((row) => ({
      time: Math.floor(row.timestamp / 1000) as Time,
      open: row.open, high: row.high, low: row.low, close: row.close,
    }));
    const volumes: HistogramData<Time>[] = rows.map((row) => ({
      time: Math.floor(row.timestamp / 1000) as Time,
      value: row.volume,
      color: row.close >= row.open ? 'rgba(0, 192, 118, 0.35)' : 'rgba(241, 70, 93, 0.35)',
    }));
    return { candles, volumes };
  }, [klinePayload]);

  // Initialize TradingView Lightweight Chart (Coinbase Slate Theme + MA Technical Overlays)
  useEffect(() => {
    if (!chartContainerRef.current) return;

    let isMounted = true;

    import('lightweight-charts').then(({ createChart, CandlestickSeries, HistogramSeries, LineSeries, ColorType }) => {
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

      // Technical Indicators: Moving Averages (MA 7, MA 25, MA 99)
      const ma7Series = chart.addSeries(LineSeries, {
        color: '#f0b90b',
        lineWidth: 1,
        priceLineVisible: false,
        lastValueVisible: false,
        visible: showMA7,
      });

      const ma25Series = chart.addSeries(LineSeries, {
        color: '#ec4899',
        lineWidth: 1,
        priceLineVisible: false,
        lastValueVisible: false,
        visible: showMA25,
      });

      const ma99Series = chart.addSeries(LineSeries, {
        color: '#00d2ff',
        lineWidth: 1,
        priceLineVisible: false,
        lastValueVisible: false,
        visible: showMA99,
      });

      // Calculate MA datasets
      const ma7Data = calculateSMA(initialChartData.candles, 7);
      const ma25Data = calculateSMA(initialChartData.candles, 25);
      const ma99Data = calculateSMA(initialChartData.candles, 99);

      candleSeries.setData(initialChartData.candles);
      volumeSeries.setData(initialChartData.volumes);
      ma7Series.setData(ma7Data);
      ma25Series.setData(ma25Data);
      ma99Series.setData(ma99Data);

      // Initialize stats
      if (initialChartData.candles.length > 0) {
        const last = initialChartData.candles[initialChartData.candles.length - 1];
        setOhlcStats({ open: last.open, high: last.high, low: last.low, close: last.close });
        setMaValues({
          ma7: ma7Data[ma7Data.length - 1]?.value,
          ma25: ma25Data[ma25Data.length - 1]?.value,
          ma99: ma99Data[ma99Data.length - 1]?.value,
        });
      }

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
      ma7SeriesRef.current = ma7Series;
      ma25SeriesRef.current = ma25Series;
      ma99SeriesRef.current = ma99Series;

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

  // Toggle MA visibility
  useEffect(() => {
    ma7SeriesRef.current?.applyOptions({ visible: showMA7 });
  }, [showMA7]);

  useEffect(() => {
    ma25SeriesRef.current?.applyOptions({ visible: showMA25 });
  }, [showMA25]);

  useEffect(() => {
    ma99SeriesRef.current?.applyOptions({ visible: showMA99 });
  }, [showMA99]);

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

  const handleTimeframeChange = (tf: Timeframe) => {
    sounds.playTab();
    setTimeframe(tf);
  };

  const handleToggleMA = (type: '7' | '25' | '99') => {
    sounds.playClick();
    if (type === '7') setShowMA7((p) => !p);
    if (type === '25') setShowMA25((p) => !p);
    if (type === '99') setShowMA99((p) => !p);
  };

  return (
    <div className="cb-chart-card">
      <div className="cb-chart-header">
        {/* Timeframe Selector */}
        <div className="cb-tf-group">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              onClick={() => handleTimeframeChange(tf)}
              className={`cb-tf-pill ${timeframe === tf ? 'active' : ''}`}
            >
              {tf}
            </button>
          ))}
        </div>

        {/* Technical Indicator MA Toggles */}
        <div className="cb-indicator-toggles">
          <button
            onClick={() => handleToggleMA('7')}
            className={`cb-ind-chip ma7 ${showMA7 ? 'active' : ''}`}
            title="Toggle MA(7)"
          >
            <span>MA7</span>
            {showMA7 && maValues.ma7 && <b className="font-mono">{maValues.ma7.toFixed(1)}</b>}
          </button>
          <button
            onClick={() => handleToggleMA('25')}
            className={`cb-ind-chip ma25 ${showMA25 ? 'active' : ''}`}
            title="Toggle MA(25)"
          >
            <span>MA25</span>
            {showMA25 && maValues.ma25 && <b className="font-mono">{maValues.ma25.toFixed(1)}</b>}
          </button>
          <button
            onClick={() => handleToggleMA('99')}
            className={`cb-ind-chip ma99 ${showMA99 ? 'active' : ''}`}
            title="Toggle MA(99)"
          >
            <span>MA99</span>
            {showMA99 && maValues.ma99 && <b className="font-mono">{maValues.ma99.toFixed(1)}</b>}
          </button>
        </div>

        {/* OHLC Bar Stats */}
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
      {klineLoading && <div className="dex-chart-state">Loading live candles…</div>}
      {klineError && <div className="dex-chart-state error">Live candle history unavailable.</div>}
      {!klineLoading && !klineError && initialChartData.candles.length === 0 && <div className="dex-chart-state">No candle history returned for this interval.</div>}
    </div>
  );
}
