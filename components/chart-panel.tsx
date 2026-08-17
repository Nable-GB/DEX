'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { BarChart3, Radio } from 'lucide-react';

interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface ChartPanelProps {
  symbol: string;
  currentPrice: number;
}

const TIMEFRAMES = ['1m', '5m', '15m', '1h', '4h', '1d'] as const;
type Timeframe = typeof TIMEFRAMES[number];

export function ChartPanel({ symbol, currentPrice }: ChartPanelProps) {
  const [timeframe, setTimeframe] = useState<Timeframe>('1h');
  const [hoveredCandle, setHoveredCandle] = useState<Candle | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Generate realistic historical candlestick data based on the symbol and price
  const candles: Candle[] = useMemo(() => {
    const data: Candle[] = [];
    const count = 52;
    const now = Date.now();
    const intervalMs =
      timeframe === '1m' ? 60000 :
      timeframe === '5m' ? 300000 :
      timeframe === '15m' ? 900000 :
      timeframe === '1h' ? 3600000 :
      timeframe === '4h' ? 14400000 : 86400000;

    let price = currentPrice * 0.95;
    const volatility = currentPrice * 0.009;

    for (let i = count; i >= 1; i--) {
      const time = now - i * intervalMs;
      const change = (Math.sin(i * 0.45) + (Math.random() - 0.47)) * volatility;
      const open = price;
      const close = price + change;
      const high = Math.max(open, close) + Math.random() * volatility * 0.8;
      const low = Math.min(open, close) - Math.random() * volatility * 0.8;
      const volume = Math.floor(Math.random() * 50 + 10) * (currentPrice > 1000 ? 0.5 : 10);

      data.push({ time, open, high, low, close, volume });
      price = close;
    }

    // Final candle ends at currentPrice
    if (data.length > 0) {
      data[data.length - 1].close = currentPrice;
      data[data.length - 1].high = Math.max(data[data.length - 1].high, currentPrice);
      data[data.length - 1].low = Math.min(data[data.length - 1].low, currentPrice);
    }

    return data;
  }, [symbol, currentPrice, timeframe]);

  // Render HTML5 Canvas Candlestick Chart
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const padding = { top: 24, right: 70, bottom: 30, left: 16 };
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    ctx.clearRect(0, 0, width, height);

    if (candles.length === 0) return;

    // Calculate Price Range
    let minP = Math.min(...candles.map((c) => c.low));
    let maxP = Math.max(...candles.map((c) => c.high));
    const margin = (maxP - minP) * 0.08;
    minP -= margin;
    maxP += margin;

    // Grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    const priceSteps = 5;
    for (let i = 0; i <= priceSteps; i++) {
      const y = padding.top + (chartH / priceSteps) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      const priceVal = maxP - ((maxP - minP) / priceSteps) * i;
      ctx.fillStyle = '#64748b';
      ctx.font = '10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(
        priceVal.toLocaleString(undefined, { minimumFractionDigits: currentPrice < 10 ? 4 : 2, maximumFractionDigits: currentPrice < 10 ? 4 : 2 }),
        width - padding.right + 8,
        y + 3
      );
    }

    // Candlesticks
    const candleSlot = chartW / candles.length;
    const candleWidth = Math.max(3, candleSlot * 0.65);

    candles.forEach((c, idx) => {
      const x = padding.left + idx * candleSlot + candleSlot / 2;
      const isUp = c.close >= c.open;
      const color = isUp ? '#10b981' : '#f43f5e';
      const wickColor = isUp ? '#10b981' : '#f43f5e';

      const yOpen = padding.top + ((maxP - c.open) / (maxP - minP)) * chartH;
      const yClose = padding.top + ((maxP - c.close) / (maxP - minP)) * chartH;
      const yHigh = padding.top + ((maxP - c.high) / (maxP - minP)) * chartH;
      const yLow = padding.top + ((maxP - c.low) / (maxP - minP)) * chartH;

      // Draw Wick
      ctx.strokeStyle = wickColor;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, yHigh);
      ctx.lineTo(x, yLow);
      ctx.stroke();

      // Draw Candle Body with slight rounded feel
      ctx.fillStyle = color;
      const bodyY = Math.min(yOpen, yClose);
      const bodyH = Math.max(2, Math.abs(yClose - yOpen));
      ctx.fillRect(x - candleWidth / 2, bodyY, candleWidth, bodyH);
    });

    // Current Price Line
    const currentY = padding.top + ((maxP - currentPrice) / (maxP - minP)) * chartH;
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#00d2ff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padding.left, currentY);
    ctx.lineTo(width - padding.right, currentY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Price tag on axis
    ctx.fillStyle = '#00d2ff';
    ctx.fillRect(width - padding.right + 2, currentY - 9, padding.right - 4, 18);
    ctx.fillStyle = '#060913';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2 }),
      width - padding.right + 6,
      currentY + 3
    );
  }, [candles, currentPrice]);

  const activeCandle = hoveredCandle || (candles.length > 0 ? candles[candles.length - 1] : null);

  return (
    <div className="pancake-card chart-card">
      <div className="pancake-card-header chart-header">
        <div className="pancake-tf-group">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`pancake-tf-pill ${timeframe === tf ? 'active' : ''}`}
            >
              {tf}
            </button>
          ))}
        </div>

        {activeCandle && (
          <div className="candle-stats-pill">
            <span>O <b className={activeCandle.close >= activeCandle.open ? 'text-green' : 'text-red'}>{activeCandle.open.toFixed(2)}</b></span>
            <span>H <b className="text-white">{activeCandle.high.toFixed(2)}</b></span>
            <span>L <b className="text-white">{activeCandle.low.toFixed(2)}</b></span>
            <span>C <b className={activeCandle.close >= activeCandle.open ? 'text-green' : 'text-red'}>{activeCandle.close.toFixed(2)}</b></span>
          </div>
        )}

        <div className="chart-actions">
          <span className="pancake-live-badge">
            <Radio size={12} className="live-pulse" /> LIVE STREAM
          </span>
        </div>
      </div>

      <div className="chart-canvas-container">
        <canvas
          ref={canvasRef}
          className="candlestick-canvas"
          onMouseMove={(e) => {
            const canvas = canvasRef.current;
            if (!canvas || candles.length === 0) return;
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left - 16;
            const chartW = rect.width - 86;
            const idx = Math.floor((x / chartW) * candles.length);
            if (idx >= 0 && idx < candles.length) {
              setHoveredCandle(candles[idx]);
            }
          }}
          onMouseLeave={() => setHoveredCandle(null)}
        />
      </div>
    </div>
  );
}
