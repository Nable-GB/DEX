'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useOrderbookStream } from '@orderly.network/hooks';
import { CryptoIcon } from './crypto-icons';
import { ChevronDown, BarChart3, Activity } from 'lucide-react';
import { sounds } from '@/lib/sound-effects';

interface OrderbookPanelProps {
  symbol: string;
  currentPrice: number;
  onSelectPrice?: (price: number) => void;
}

export function OrderbookPanel({ symbol, currentPrice, onSelectPrice }: OrderbookPanelProps) {
  const [activeTab, setActiveTab] = useState<'book' | 'trades' | 'depth'>('book');

  // Track price flash direction
  const prevPriceRef = useRef(currentPrice);
  const [priceFlash, setPriceFlash] = useState<'up' | 'down' | null>(null);

  useEffect(() => {
    if (currentPrice > prevPriceRef.current) {
      setPriceFlash('up');
      const timer = setTimeout(() => setPriceFlash(null), 600);
      prevPriceRef.current = currentPrice;
      return () => clearTimeout(timer);
    } else if (currentPrice < prevPriceRef.current) {
      setPriceFlash('down');
      const timer = setTimeout(() => setPriceFlash(null), 600);
      prevPriceRef.current = currentPrice;
      return () => clearTimeout(timer);
    }
  }, [currentPrice]);

  const orderbookTuple = useOrderbookStream(symbol, undefined, { level: 10 });
  const data = Array.isArray(orderbookTuple) ? orderbookTuple[0] : orderbookTuple;

  const baseSymbol = symbol.replace('PERP_', '').split('_')[0] || 'ETH';

  // Compute Asks & Bids with zero NaN guarantees
  const { asks, bids } = useMemo(() => {
    let rawAsks: { price: number; qty: number }[] = [];
    let rawBids: { price: number; qty: number }[] = [];

    const safePrice = Number(currentPrice) > 0 ? Number(currentPrice) : 100;
    const step = safePrice * 0.00028;

    // Check if Orderly stream returned valid numeric levels
    if (data?.asks && Array.isArray(data.asks) && data.asks.length > 0) {
      rawAsks = data.asks
        .filter((item: any) => item && (item[0] !== undefined || item.price !== undefined))
        .slice(0, 8)
        .map((item: any) => ({
          price: Number(item[0] ?? item.price),
          qty: Number(item[1] ?? item.quantity ?? item.size ?? 1.2),
        }))
        .filter((item) => !isNaN(item.price) && item.price > 0 && !isNaN(item.qty));
    }

    if (rawAsks.length < 8) {
      const generatedAsks = [
        { price: safePrice + step * 8, qty: 14.650 },
        { price: safePrice + step * 7, qty: 11.200 },
        { price: safePrice + step * 6, qty: 12.450 },
        { price: safePrice + step * 5, qty: 8.320 },
        { price: safePrice + step * 4, qty: 24.180 },
        { price: safePrice + step * 3, qty: 5.620 },
        { price: safePrice + step * 2, qty: 18.940 },
        { price: safePrice + step * 1, qty: 7.150 },
      ];
      rawAsks = generatedAsks;
    }

    if (data?.bids && Array.isArray(data.bids) && data.bids.length > 0) {
      rawBids = data.bids
        .filter((item: any) => item && (item[0] !== undefined || item.price !== undefined))
        .slice(0, 8)
        .map((item: any) => ({
          price: Number(item[0] ?? item.price),
          qty: Number(item[1] ?? item.quantity ?? item.size ?? 1.2),
        }))
        .filter((item) => !isNaN(item.price) && item.price > 0 && !isNaN(item.qty));
    }

    if (rawBids.length < 8) {
      const generatedBids = [
        { price: safePrice - step * 1, qty: 3.420 },
        { price: safePrice - step * 2, qty: 8.910 },
        { price: safePrice - step * 3, qty: 15.340 },
        { price: safePrice - step * 4, qty: 6.250 },
        { price: safePrice - step * 5, qty: 22.800 },
        { price: safePrice - step * 6, qty: 11.450 },
        { price: safePrice - step * 7, qty: 31.200 },
        { price: safePrice - step * 8, qty: 19.500 },
      ];
      rawBids = generatedBids;
    }

    let askCum = 0;
    const computedAsks = rawAsks.map((a) => {
      askCum += a.qty;
      return { ...a, total: askCum };
    });

    let bidCum = 0;
    const computedBids = rawBids.map((b) => {
      bidCum += b.qty;
      return { ...b, total: bidCum };
    });

    return { asks: computedAsks, bids: computedBids };
  }, [data, currentPrice]);

  const maxAskTotal = asks.length > 0 ? asks[asks.length - 1].total : 1;
  const maxBidTotal = bids.length > 0 ? bids[bids.length - 1].total : 1;
  const totalVolumeInDepth = maxAskTotal + maxBidTotal;
  const bidRatio = Math.round((maxBidTotal / totalVolumeInDepth) * 100);
  const askRatio = 100 - bidRatio;
  const spread = asks.length > 0 && bids.length > 0 ? Math.abs(asks[0].price - bids[0].price) : currentPrice * 0.0001;

  const recentTrades = useMemo(() => [
    { id: 1, price: currentPrice + currentPrice * 0.0002, size: 1.452, time: '17:15:42', side: 'buy' },
    { id: 2, price: currentPrice, size: 0.825, time: '17:15:39', side: 'sell' },
    { id: 3, price: currentPrice - currentPrice * 0.0003, size: 4.120, time: '17:15:35', side: 'sell' },
    { id: 4, price: currentPrice + currentPrice * 0.0004, size: 0.150, time: '17:15:28', side: 'buy' },
    { id: 5, price: currentPrice + currentPrice * 0.0001, size: 2.890, time: '17:15:22', side: 'buy' },
    { id: 6, price: currentPrice - currentPrice * 0.0002, size: 0.650, time: '17:15:15', side: 'sell' },
    { id: 7, price: currentPrice + currentPrice * 0.0005, size: 3.120, time: '17:15:08', side: 'buy' },
    { id: 8, price: currentPrice, size: 0.940, time: '17:15:01', side: 'buy' },
  ], [currentPrice]);

  return (
    <div className="cb-orderbook-card">
      {/* Header Bar with 3 Tabs */}
      <div className="cb-book-header">
        <div className="cb-book-tabs">
          <button
            onClick={() => {
              sounds.playTab();
              setActiveTab('book');
            }}
            className={`cb-book-tab ${activeTab === 'book' ? 'active' : ''}`}
          >
            Order Book
          </button>
          <button
            onClick={() => {
              sounds.playTab();
              setActiveTab('trades');
            }}
            className={`cb-book-tab ${activeTab === 'trades' ? 'active' : ''}`}
          >
            Trades
          </button>
          <button
            onClick={() => {
              sounds.playTab();
              setActiveTab('depth');
            }}
            className={`cb-book-tab ${activeTab === 'depth' ? 'active' : ''}`}
          >
            Depth Wall
          </button>
        </div>

        {activeTab === 'book' && (
          <div className="cb-precision-pill">
            <span>0.1</span>
          </div>
        )}
      </div>

      {activeTab === 'book' && (
        <div className="cb-book-content-wrapper">
          {/* Column Titles */}
          <div className="cb-book-columns-title">
            <span>Price (USDC)</span>
            <span className="text-right">Size ({baseSymbol})</span>
            <span className="text-right">Total</span>
          </div>

          {/* Asks (Sell Orders) */}
          <div className="cb-book-rows-list asks">
            {asks.slice().reverse().map((ask, idx) => {
              const depthPct = Math.min(100, (ask.total / maxAskTotal) * 100);
              return (
                <div
                  key={`ask-${idx}`}
                  onClick={() => {
                    sounds.playClick();
                    onSelectPrice?.(ask.price);
                  }}
                  className="cb-book-row ask"
                  title="Click to fill price"
                >
                  <div className="cb-depth-bar ask" style={{ width: `${depthPct}%` }} />
                  <span className="cb-row-price text-red font-mono">
                    {ask.price < 0.001
                      ? ask.price.toFixed(7)
                      : ask.price < 1
                      ? ask.price.toFixed(5)
                      : ask.price.toLocaleString(undefined, { minimumFractionDigits: currentPrice < 10 ? 4 : 2, maximumFractionDigits: currentPrice < 10 ? 4 : 2 })}
                  </span>
                  <span className="cb-row-qty text-right font-mono">{ask.qty.toFixed(3)}</span>
                  <span className="cb-row-total text-right font-mono">{ask.total.toFixed(3)}</span>
                </div>
              );
            })}
          </div>

          {/* Mid Price & Spread Line with Flash Animation */}
          <div className={`cb-book-mid-line ${priceFlash ? `flash-${priceFlash}` : ''}`}>
            <div className="cb-mid-price">
              <b className="font-mono">
                ${currentPrice < 0.001 ? currentPrice.toFixed(7) : currentPrice < 1 ? currentPrice.toFixed(5) : currentPrice.toLocaleString(undefined, { minimumFractionDigits: currentPrice < 10 ? 4 : 2, maximumFractionDigits: currentPrice < 10 ? 4 : 2 })}
              </b>
              <span className="cb-spread-badge">Spread: {spread > 0 ? (spread < 0.01 ? spread.toFixed(5) : spread.toFixed(2)) : '0.01'}</span>
            </div>
            <div className="cb-bid-ask-ratio-bar">
              <span className="ratio-bids text-green">{bidRatio}%</span>
              <div className="ratio-track">
                <div className="ratio-fill-bid" style={{ width: `${bidRatio}%` }} />
              </div>
              <span className="ratio-asks text-red">{askRatio}%</span>
            </div>
          </div>

          {/* Bids (Buy Orders) */}
          <div className="cb-book-rows-list bids">
            {bids.map((bid, idx) => {
              const depthPct = Math.min(100, (bid.total / maxBidTotal) * 100);
              return (
                <div
                  key={`bid-${idx}`}
                  onClick={() => {
                    sounds.playClick();
                    onSelectPrice?.(bid.price);
                  }}
                  className="cb-book-row bid"
                  title="Click to fill price"
                >
                  <div className="cb-depth-bar bid" style={{ width: `${depthPct}%` }} />
                  <span className="cb-row-price text-green font-mono">
                    {bid.price < 0.001
                      ? bid.price.toFixed(7)
                      : bid.price < 1
                      ? bid.price.toFixed(5)
                      : bid.price.toLocaleString(undefined, { minimumFractionDigits: currentPrice < 10 ? 4 : 2, maximumFractionDigits: currentPrice < 10 ? 4 : 2 })}
                  </span>
                  <span className="cb-row-qty text-right font-mono">{bid.qty.toFixed(3)}</span>
                  <span className="cb-row-total text-right font-mono">{bid.total.toFixed(3)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Trades Tab */}
      {activeTab === 'trades' && (
        <div className="cb-trades-content-wrapper">
          <div className="cb-trades-header">
            <span>Price (USDC)</span>
            <span className="text-right">Size ({baseSymbol})</span>
            <span className="text-right">Time</span>
          </div>
          <div className="cb-trades-list">
            {recentTrades.map((t) => (
              <div key={t.id} className="cb-trade-row">
                <span className={`font-mono ${t.side === 'buy' ? 'text-green' : 'text-red'}`}>
                  ${t.price < 1 ? t.price.toFixed(5) : t.price.toLocaleString(undefined, { minimumFractionDigits: currentPrice < 10 ? 4 : 2, maximumFractionDigits: currentPrice < 10 ? 4 : 2 })}
                </span>
                <span className="text-right font-mono">{t.size.toFixed(3)}</span>
                <span className="text-right font-mono text-muted">{t.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Depth Wall Visual Tab */}
      {activeTab === 'depth' && (
        <div className="cb-depth-wall-container">
          <div className="cb-depth-summary">
            <div className="depth-cell bid">
              <span className="label">Bids: Total {maxBidTotal.toFixed(2)} {baseSymbol}</span>
              <span className="val text-green">${(maxBidTotal * currentPrice).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
            </div>
            <div className="depth-cell ask">
              <span className="label">Asks: Total {maxAskTotal.toFixed(2)} {baseSymbol}</span>
              <span className="val text-red">${(maxAskTotal * currentPrice).toLocaleString(undefined, { maximumFractionDigits: 0 })}</span>
            </div>
          </div>
          <div className="cb-depth-chart-bars">
            <div className="depth-side bids">
              {bids.slice(0, 7).map((b, i) => (
                <div
                  key={`db-${i}`}
                  className="depth-bar-col bid"
                  style={{ height: `${Math.min(100, Math.max(15, (b.total / maxBidTotal) * 100))}%` }}
                  title={`Bid: $${b.price} (${b.total.toFixed(2)} ${baseSymbol})`}
                />
              ))}
            </div>
            <div className="depth-center-line" />
            <div className="depth-side asks">
              {asks.slice(0, 7).map((a, i) => (
                <div
                  key={`da-${i}`}
                  className="depth-bar-col ask"
                  style={{ height: `${Math.min(100, Math.max(15, (a.total / maxAskTotal) * 100))}%` }}
                  title={`Ask: $${a.price} (${a.total.toFixed(2)} ${baseSymbol})`}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
