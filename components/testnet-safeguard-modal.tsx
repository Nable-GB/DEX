'use client';

import React, { useState } from 'react';
import { AlertCircle, ShieldAlert, X } from 'lucide-react';
import { MarketInfo } from './market-header';

export interface OrderPreviewDetails {
  market: MarketInfo;
  side: 'Long' | 'Short';
  orderType: 'Market' | 'Limit';
  price: number;
  size: number;
  leverage: number;
  notionalValue: number;
  marginRequired: number;
  estLiqPrice: number;
}

interface TestnetSafeguardModalProps {
  isOpen: boolean;
  order: OrderPreviewDetails;
  onConfirm: () => void;
  onClose: () => void;
  isSubmitting?: boolean;
}

export function TestnetSafeguardModal({
  isOpen,
  order,
  onConfirm,
  onClose,
  isSubmitting = false,
}: TestnetSafeguardModalProps) {
  const [acknowledged, setAcknowledged] = useState(true);
  const [fastExec, setFastExec] = useState(false);

  if (!isOpen) return null;

  const isLong = order.side === 'Long';

  return (
    <div className="modal-overlay">
      <div className="modal-card safeguard-card">
        <div className="modal-header">
          <div className="modal-title-group">
            <ShieldAlert size={20} className="text-yellow" />
            <h3>Testnet Order Safeguard</h3>
          </div>
          <button onClick={onClose} className="modal-close-btn">
            <X size={18} />
          </button>
        </div>

        <div className="testnet-warning-badge">
          <AlertCircle size={16} />
          <div>
            <b>Arbitrum Sepolia Testnet Safeguard</b>
            <p>
              This is a testnet transaction using non-real test funds. No real cryptocurrency will be spent or acquired.
            </p>
          </div>
        </div>

        <div className="order-summary-table">
          <div className="summary-row">
            <span>Market / Action</span>
            <b className={isLong ? 'text-green' : 'text-red'}>
              {order.side.toUpperCase()} {order.market.displaySymbol}
            </b>
          </div>
          <div className="summary-row">
            <span>Order Type</span>
            <b>{order.orderType} Order</b>
          </div>
          <div className="summary-row">
            <span>Execution Price</span>
            <b>
              {order.orderType === 'Market'
                ? 'Best Market Price (~$' + order.price.toLocaleString(undefined, { minimumFractionDigits: 2 }) + ')'
                : '$' + order.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </b>
          </div>
          <div className="summary-row">
            <span>Order Size</span>
            <b>
              {order.size} {order.market.base} (~${order.notionalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })})
            </b>
          </div>
          <div className="summary-row">
            <span>Leverage</span>
            <b className="text-cyan">{order.leverage}×</b>
          </div>
          <div className="summary-row">
            <span>Margin Required</span>
            <b>${order.marginRequired.toLocaleString(undefined, { minimumFractionDigits: 2 })} USDC</b>
          </div>
          <div className="summary-row highlight">
            <span>Est. Liquidation Price</span>
            <b className="text-yellow">
              ${order.estLiqPrice > 0 ? order.estLiqPrice.toLocaleString(undefined, { minimumFractionDigits: 2 }) : 'N/A'}
            </b>
          </div>
        </div>

        {order.leverage >= 10 && (
          <div className="leverage-risk-notice">
            ⚠️ <b>High Leverage Warning:</b> Exposure above 10× incurs higher liquidation sensitivity.
          </div>
        )}

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.target.checked)}
          />
          <span>I understand this order executes on Orderly Testnet.</span>
        </label>

        <label className="checkbox-label fast-exec-label">
          <input
            type="checkbox"
            checked={fastExec}
            onChange={(e) => setFastExec(e.target.checked)}
          />
          <span>⚡ Enable 1-Click Fast Execution (skip confirmation in future)</span>
        </label>

        <div className="modal-actions">
          <button onClick={onClose} className="btn-secondary" disabled={isSubmitting}>
            Cancel
          </button>
          <button
            onClick={() => {
              if (fastExec) {
                try {
                  localStorage.setItem('verichain_fast_execution', 'true');
                } catch {
                  // ignore localStorage error
                }
              }
              onConfirm();
            }}
            disabled={!acknowledged || isSubmitting}
            className={`btn-primary ${isLong ? 'btn-long' : 'btn-short'}`}
          >
            {isSubmitting ? 'Submitting Order...' : `Confirm ${order.side}`}
          </button>
        </div>
      </div>
    </div>
  );
}
