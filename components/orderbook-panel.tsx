'use client';

import React from 'react';
import { useOrderbookStream } from '@orderly.network/hooks';

interface OrderbookPanelProps {
  symbol: string;
  currentPrice: number;
  onSelectPrice?: (price: number) => void;
}

export function OrderbookPanel({ symbol, currentPrice, onSelectPrice }: OrderbookPanelProps) {
  const orderbookTuple = useOrderbookStream(symbol, undefined, {
    level: 7,
  });
  const data = Array.isArray(orderbookTuple) ? orderbookTuple[0] : orderbookTuple;

  // Prepare asks and bids (using live stream or deterministic testnet fallback depth)
  const asks = React.useMemo(() => {
    if (data?.asks && data.asks.length > 0) {
      return data.asks.slice(0, 6).map((item: any) => ({
        price: Number(item[0]),
        qty: Number(item[1]),
      }));
    }
    const step = currentPrice * 0.0003;
    return [
      { price: currentPrice + step * 6, qty: 0.842 },
      { price: currentPrice + step * 5, qty: 1.450 },
      { price: currentPrice + step * 4, qty: 0.320 },
      { price: currentPrice + step * 3, qty: 2.100 },
      { price: currentPrice + step * 2, qty: 0.980 },
      { price: currentPrice + step * 1, qty: 0.450 },
    ];
  }, [data, currentPrice]);

  const bids = React.useMemo(() => {
    if (data?.bids && data.bids.length > 0) {
      return data.bids.slice(0, 6).map((item: any) => ({
        price: Number(item[0]),
        qty: Number(item[1]),
      }));
    }
    const step = currentPrice * 0.0003;
    return [
      { price: currentPrice - step * 1, qty: 0.520 },
      { price: currentPrice - step * 2, qty: 1.150 },
      { price: currentPrice - step * 3, qty: 0.880 },
      { price: currentPrice - step * 4, qty: 2.450 },
      { price: currentPrice - step * 5, qty: 1.820 },
      { price: currentPrice - step * 6, qty: 3.100 },
    ];
  }, [data, currentPrice]);

  const maxAskQty = Math.max(...asks.map((a) => a.qty), 1);
  const maxBidQty = Math.max(...bids.map((b) => b.qty), 1);
  const spread = asks.length > 0 && bids.length > 0 ? (asks[asks.length - 1].price - bids[0].price) : 0;

  return (
    <div className="pancake-card orderbook-card">
      <div className="pancake-card-header">
        <span className="pancake-card-title">Order Book</span>
        <span className="orderbook-unit-badge">Size (USDC)</span>
      </div>

      <div className="pancake-orderbook-head">
        <span>Price</span>
        <span>Size</span>
      </div>

      {/* Asks (Sell Orders) */}
      <div className="pancake-book-rows asks">
        {asks.map((ask, idx) => {
          const depthPercent = Math.min(100, (ask.qty / maxAskQty) * 100);
          return (
            <div
              key={`ask-${idx}-${ask.price}`}
              className="pancake-book-row ask-row"
              onClick={() => onSelectPrice?.(ask.price)}
              title="Click to fill price"
            >
              <div
                className="depth-bar ask-depth"
                style={{ width: `${depthPercent}%` }}
              />
              <span className="row-price text-red">
                {ask.price.toLocaleString(undefined, {
                  minimumFractionDigits: currentPrice < 10 ? 4 : 2,
                  maximumFractionDigits: currentPrice < 10 ? 4 : 2,
                })}
              </span>
              <span className="row-qty">{ask.qty.toFixed(3)}</span>
            </div>
          );
        })}
      </div>

      {/* Mid Price & Spread Pill Banner */}
      <div className="pancake-book-mid">
        <span className="mid-price">
          ${currentPrice.toLocaleString(undefined, {
            minimumFractionDigits: currentPrice < 10 ? 4 : 2,
            maximumFractionDigits: currentPrice < 10 ? 4 : 2,
          })}
        </span>
        <span className="pancake-spread-pill">
          Spread: {spread > 0 ? spread.toFixed(2) : '0.10'} ({((spread / currentPrice) * 100).toFixed(3)}%)
        </span>
      </div>

      {/* Bids (Buy Orders) */}
      <div className="pancake-book-rows bids">
        {bids.map((bid, idx) => {
          const depthPercent = Math.min(100, (bid.qty / maxBidQty) * 100);
          return (
            <div
              key={`bid-${idx}-${bid.price}`}
              className="pancake-book-row bid-row"
              onClick={() => onSelectPrice?.(bid.price)}
              title="Click to fill price"
            >
              <div
                className="depth-bar bid-depth"
                style={{ width: `${depthPercent}%` }}
              />
              <span className="row-price text-green">
                {bid.price.toLocaleString(undefined, {
                  minimumFractionDigits: currentPrice < 10 ? 4 : 2,
                  maximumFractionDigits: currentPrice < 10 ? 4 : 2,
                })}
              </span>
              <span className="row-qty">{bid.qty.toFixed(3)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
