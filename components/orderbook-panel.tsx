'use client';

import React, { useState, useMemo } from 'react';
import { useOrderbookStream } from '@orderly.network/hooks';
import { ChevronDown, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface OrderbookPanelProps {
  symbol: string;
  currentPrice: number;
  onSelectPrice?: (price: number) => void;
}

export function OrderbookPanel({ symbol, currentPrice, onSelectPrice }: OrderbookPanelProps) {
  const [activeTab, setActiveTab] = useState<'book' | 'trades'>('book');
  const [aggregation, setAggregation] = useState<string>('0.1');

  const orderbookTuple = useOrderbookStream(symbol, undefined, { level: 12 });
  const data = Array.isArray(orderbookTuple) ? orderbookTuple[0] : orderbookTuple;

  const baseSymbol = symbol.replace('PERP_', '').split('_')[0] || 'ETH';

  // Compute Asks & Bids with Cumulative Total
  const { asks, bids } = useMemo(() => {
    let rawAsks: { price: number; qty: number }[] = [];
    let rawBids: { price: number; qty: number }[] = [];

    if (data?.asks && data.asks.length > 0) {
      rawAsks = data.asks.slice(0, 11).map((item: any) => ({
        price: Number(item[0]),
        qty: Number(item[1]),
      }));
    } else {
      const step = currentPrice * 0.0002;
      rawAsks = [
        { price: currentPrice + step * 10, qty: 39.4936 },
        { price: currentPrice + step * 9, qty: 32.0975 },
        { price: currentPrice + step * 8, qty: 40.6897 },
        { price: currentPrice + step * 7, qty: 128.4588 },
        { price: currentPrice + step * 6, qty: 37.6201 },
        { price: currentPrice + step * 5, qty: 23.4189 },
        { price: currentPrice + step * 4, qty: 23.9541 },
        { price: currentPrice + step * 3, qty: 22.1676 },
        { price: currentPrice + step * 2, qty: 10.6794 },
        { price: currentPrice + step * 1, qty: 10.6294 },
        { price: currentPrice + step * 0.5, qty: 10.6265 },
      ];
    }

    if (data?.bids && data.bids.length > 0) {
      rawBids = data.bids.slice(0, 11).map((item: any) => ({
        price: Number(item[0]),
        qty: Number(item[1]),
      }));
    } else {
      const step = currentPrice * 0.0002;
      rawBids = [
        { price: currentPrice - step * 0.5, qty: 102.6719 },
        { price: currentPrice - step * 1, qty: 1.9731 },
        { price: currentPrice - step * 2, qty: 11.8454 },
        { price: currentPrice - step * 3, qty: 24.6938 },
        { price: currentPrice - step * 4, qty: 18.3392 },
        { price: currentPrice - step * 5, qty: 35.7155 },
        { price: currentPrice - step * 6, qty: 29.6680 },
        { price: currentPrice - step * 7, qty: 56.7498 },
        { price: currentPrice - step * 8, qty: 58.0503 },
        { price: currentPrice - step * 9, qty: 80.1473 },
        { price: currentPrice - step * 10, qty: 90.0184 },
      ];
    }

    // Cumulative Totals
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

  // Mock Recent Trades Data for Last Trades Tab
  const recentTrades = useMemo(() => {
    const now = Date.now();
    return [
      { id: 1, price: currentPrice + 0.1, size: 1.452, time: '17:05:42', side: 'buy' },
      { id: 2, price: currentPrice, size: 0.825, time: '17:05:39', side: 'sell' },
      { id: 3, price: currentPrice - 0.2, size: 4.120, time: '17:05:35', side: 'sell' },
      { id: 4, price: currentPrice + 0.3, size: 0.150, time: '17:05:28', side: 'buy' },
      { id: 5, price: currentPrice + 0.2, size: 2.890, time: '17:05:22', side: 'buy' },
      { id: 6, price: currentPrice - 0.1, size: 0.650, time: '17:05:15', side: 'sell' },
      { id: 7, price: currentPrice, size: 5.000, time: '17:05:08', side: 'buy' },
      { id: 8, price: currentPrice - 0.3, size: 1.200, time: '17:05:01', side: 'sell' },
    ];
  }, [currentPrice]);

  return (
    <div className="pro-orderbook-container">
      {/* Top Header: Tabs + Aggregation Dropdown */}
      <div className="book-header-tabs-row">
        <div className="book-tabs-group">
          <button
            onClick={() => setActiveTab('book')}
            className={`book-tab-btn ${activeTab === 'book' ? 'active' : ''}`}
          >
            Order book
          </button>
          <button
            onClick={() => setActiveTab('trades')}
            className={`book-tab-btn ${activeTab === 'trades' ? 'active' : ''}`}
          >
            Last trades
          </button>
        </div>

        {activeTab === 'book' && (
          <div className="aggregation-dropdown-pill">
            <span>{aggregation}</span>
            <ChevronDown size={12} />
          </div>
        )}
      </div>

      {activeTab === 'book' ? (
        <>
          {/* Table Header: 3 Columns */}
          <div className="book-table-columns-header">
            <span className="col-price">Price(USDC)</span>
            <span className="col-qty">Qty({baseSymbol})</span>
            <span className="col-total">Total({baseSymbol})</span>
          </div>

          {/* Asks (Sell Orders) - Red */}
          <div className="book-rows-list asks-list">
            {asks.slice().reverse().map((ask, idx) => {
              const depthPct = Math.min(100, (ask.total / maxAskTotal) * 100);
              return (
                <div
                  key={`ask-${idx}`}
                  onClick={() => onSelectPrice?.(ask.price)}
                  className="book-row ask-row"
                  title="Click to set price"
                >
                  <div className="row-depth-bar ask-depth-fill" style={{ width: `${depthPct}%` }} />
                  <span className="cell-price text-red">
                    {ask.price.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 2 })}
                  </span>
                  <span className="cell-qty">{ask.qty.toFixed(4)}</span>
                  <span className="cell-total">{ask.total.toFixed(4)}</span>
                </div>
              );
            })}
          </div>

          {/* Mid Price & Spread Banner */}
          <div className="book-mid-price-banner">
            <div className="mid-left">
              <span className="mid-price-val text-white">
                {currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="mid-index-badge text-yellow">
                ⚑ {(currentPrice * 0.9999).toFixed(2)}
              </span>
            </div>
            <span className="mid-spread-pct">
              {((spread / currentPrice) * 100).toFixed(4)}%
            </span>
          </div>

          {/* Bids (Buy Orders) - Green */}
          <div className="book-rows-list bids-list">
            {bids.map((bid, idx) => {
              const depthPct = Math.min(100, (bid.total / maxBidTotal) * 100);
              return (
                <div
                  key={`bid-${idx}`}
                  onClick={() => onSelectPrice?.(bid.price)}
                  className="book-row bid-row"
                  title="Click to set price"
                >
                  <div className="row-depth-bar bid-depth-fill" style={{ width: `${depthPct}%` }} />
                  <span className="cell-price text-green">
                    {bid.price.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 2 })}
                  </span>
                  <span className="cell-qty">{bid.qty.toFixed(4)}</span>
                  <span className="cell-total">{bid.total.toFixed(4)}</span>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        /* Last Trades List */
        <div className="recent-trades-container">
          <div className="trades-table-head">
            <span>Price(USDC)</span>
            <span>Qty({baseSymbol})</span>
            <span>Time</span>
          </div>
          <div className="trades-list-rows">
            {recentTrades.map((t) => (
              <div key={t.id} className="trade-row">
                <span className={`trade-price ${t.side === 'buy' ? 'text-green' : 'text-red'}`}>
                  {t.price.toFixed(2)}
                </span>
                <span className="trade-size">{t.size.toFixed(4)}</span>
                <span className="trade-time text-muted">{t.time}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
