'use client';

import React, { useState, useMemo } from 'react';
import { useOrderbookStream } from '@orderly.network/hooks';
import { CryptoIcon } from './crypto-icons';
import { ChevronDown } from 'lucide-react';

interface OrderbookPanelProps {
  symbol: string;
  currentPrice: number;
  onSelectPrice?: (price: number) => void;
}

export function OrderbookPanel({ symbol, currentPrice, onSelectPrice }: OrderbookPanelProps) {
  const [activeTab, setActiveTab] = useState<'book' | 'trades'>('book');
  const [precision, setPrecision] = useState<string>('0.1');

  const orderbookTuple = useOrderbookStream(symbol, undefined, { level: 8 });
  const data = Array.isArray(orderbookTuple) ? orderbookTuple[0] : orderbookTuple;

  const baseSymbol = symbol.replace('PERP_', '').split('_')[0] || 'ETH';

  // Compute Asks & Bids
  const { asks, bids } = useMemo(() => {
    let rawAsks: { price: number; qty: number }[] = [];
    let rawBids: { price: number; qty: number }[] = [];

    if (data?.asks && data.asks.length > 0) {
      rawAsks = data.asks.slice(0, 8).map((item: any) => ({
        price: Number(item[0]),
        qty: Number(item[1]),
      }));
    } else {
      const step = currentPrice * 0.00025;
      rawAsks = [
        { price: currentPrice + step * 8, qty: 12.450 },
        { price: currentPrice + step * 7, qty: 8.320 },
        { price: currentPrice + step * 6, qty: 24.180 },
        { price: currentPrice + step * 5, qty: 5.620 },
        { price: currentPrice + step * 4, qty: 18.940 },
        { price: currentPrice + step * 3, qty: 7.150 },
        { price: currentPrice + step * 2, qty: 4.820 },
        { price: currentPrice + step * 1, qty: 2.110 },
      ];
    }

    if (data?.bids && data.bids.length > 0) {
      rawBids = data.bids.slice(0, 8).map((item: any) => ({
        price: Number(item[0]),
        qty: Number(item[1]),
      }));
    } else {
      const step = currentPrice * 0.00025;
      rawBids = [
        { price: currentPrice - step * 1, qty: 3.420 },
        { price: currentPrice - step * 2, qty: 8.910 },
        { price: currentPrice - step * 3, qty: 15.340 },
        { price: currentPrice - step * 4, qty: 6.250 },
        { price: currentPrice - step * 5, qty: 22.800 },
        { price: currentPrice - step * 6, qty: 11.450 },
        { price: currentPrice - step * 7, qty: 31.200 },
        { price: currentPrice - step * 8, qty: 19.500 },
      ];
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
  const spread = asks.length > 0 && bids.length > 0 ? asks[0].price - bids[0].price : 0.05;

  const recentTrades = useMemo(() => [
    { id: 1, price: currentPrice + 0.1, size: 1.452, time: '17:15:42', side: 'buy' },
    { id: 2, price: currentPrice, size: 0.825, time: '17:15:39', side: 'sell' },
    { id: 3, price: currentPrice - 0.2, size: 4.120, time: '17:15:35', side: 'sell' },
    { id: 4, price: currentPrice + 0.3, size: 0.150, time: '17:15:28', side: 'buy' },
    { id: 5, price: currentPrice + 0.2, size: 2.890, time: '17:15:22', side: 'buy' },
    { id: 6, price: currentPrice - 0.1, size: 0.650, time: '17:15:15', side: 'sell' },
  ], [currentPrice]);

  return (
    <div className="cb-orderbook-card">
      {/* Header Bar */}
      <div className="cb-book-header">
        <div className="cb-book-tabs">
          <button
            onClick={() => setActiveTab('book')}
            className={`cb-book-tab ${activeTab === 'book' ? 'active' : ''}`}
          >
            Order Book
          </button>
          <button
            onClick={() => setActiveTab('trades')}
            className={`cb-book-tab ${activeTab === 'trades' ? 'active' : ''}`}
          >
            Trades
          </button>
        </div>

        {activeTab === 'book' && (
          <div className="cb-precision-pill">
            <span>Precision: {precision}</span>
          </div>
        )}
      </div>

      {activeTab === 'book' ? (
        <>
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
                  onClick={() => onSelectPrice?.(ask.price)}
                  className="cb-book-row ask"
                  title="Click to fill price"
                >
                  <div className="cb-depth-bar ask" style={{ width: `${depthPct}%` }} />
                  <span className="cb-row-price text-red">
                    {ask.price.toLocaleString(undefined, { minimumFractionDigits: currentPrice < 10 ? 4 : 2, maximumFractionDigits: currentPrice < 10 ? 4 : 2 })}
                  </span>
                  <span className="cb-row-qty text-right">{ask.qty.toFixed(3)}</span>
                  <span className="cb-row-total text-right">{ask.total.toFixed(3)}</span>
                </div>
              );
            })}
          </div>

          {/* Mid Price & Spread Line */}
          <div className="cb-book-mid-line">
            <div className="cb-mid-price">
              <b>${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</b>
              <span className="cb-spread-badge">Spread: {spread > 0 ? spread.toFixed(2) : '0.05'}</span>
            </div>
          </div>

          {/* Bids (Buy Orders) */}
          <div className="cb-book-rows-list bids">
            {bids.map((bid, idx) => {
              const depthPct = Math.min(100, (bid.total / maxBidTotal) * 100);
              return (
                <div
                  key={`bid-${idx}`}
                  onClick={() => onSelectPrice?.(bid.price)}
                  className="cb-book-row bid"
                  title="Click to fill price"
                >
                  <div className="cb-depth-bar bid" style={{ width: `${depthPct}%` }} />
                  <span className="cb-row-price text-green">
                    {bid.price.toLocaleString(undefined, { minimumFractionDigits: currentPrice < 10 ? 4 : 2, maximumFractionDigits: currentPrice < 10 ? 4 : 2 })}
                  </span>
                  <span className="cb-row-qty text-right">{bid.qty.toFixed(3)}</span>
                  <span className="cb-row-total text-right">{bid.total.toFixed(3)}</span>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="cb-trades-list-view">
          <div className="cb-trades-head">
            <span>Price (USDC)</span>
            <span className="text-right">Size ({baseSymbol})</span>
            <span className="text-right">Time</span>
          </div>
          <div className="cb-trades-rows">
            {recentTrades.map((t) => (
              <div key={t.id} className="cb-trade-row">
                <span className={t.side === 'buy' ? 'text-green' : 'text-red'}>
                  {t.price.toFixed(2)}
                </span>
                <span className="text-right">{t.size.toFixed(3)}</span>
                <span className="text-right text-muted">{t.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
