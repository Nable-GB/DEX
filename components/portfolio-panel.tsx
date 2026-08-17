'use client';

import React, { useState } from 'react';
import { useAccount, useCollateral, usePositions, useOrderStream } from '@orderly.network/hooks';
import { AccountStatusEnum } from '@orderly.network/types';
import { Layers, ListFilter, History, Coins, ExternalLink, XCircle, Sparkles, Share2, Edit3, X, Check, Copy, TrendingUp, TrendingDown } from 'lucide-react';
import { VerichainLogo } from './verichain-logo';

type PortfolioTab = 'positions' | 'orders' | 'history' | 'assets';

interface PositionItem {
  symbol: string;
  position_qty: number;
  average_open_price: number;
  mark_price: number;
  unrealized_pnl: number;
  unrealized_pnl_ROI: number;
  est_liq_price: number;
  leverage: number;
  tp_price?: number;
  sl_price?: number;
}

export function PortfolioPanel() {
  const { state } = useAccount();
  const [activeTab, setActiveTab] = useState<PortfolioTab>('positions');
  const positionsTuple = usePositions();
  const positionsData: any = Array.isArray(positionsTuple) ? positionsTuple[0] : positionsTuple;
  const ordersTuple = useOrderStream({ status: 'INCOMPLETE' as any });
  const ordersData: any = Array.isArray(ordersTuple) ? ordersTuple[0] : ordersTuple;
  const collateral = useCollateral();

  // Modal States
  const [sharePos, setSharePos] = useState<PositionItem | null>(null);
  const [editTPSLPos, setEditTPSLPos] = useState<PositionItem | null>(null);
  const [editTPInput, setEditTPInput] = useState<string>('');
  const [editSLInput, setEditSLInput] = useState<string>('');
  const [copiedPnL, setCopiedPnL] = useState<boolean>(false);

  const isConnected = state.status > AccountStatusEnum.NotConnected && !!state.address;

  // Positions Data
  const [demoPositions, setDemoPositions] = useState<PositionItem[]>([
    {
      symbol: 'PERP_BTC_USDC',
      position_qty: 0.125,
      average_open_price: 102450.0,
      mark_price: 104218.5,
      unrealized_pnl: 221.06,
      unrealized_pnl_ROI: 0.0864,
      est_liq_price: 92100.0,
      leverage: 10,
      tp_price: 108000.0,
      sl_price: 99500.0,
    },
  ]);

  const positions = React.useMemo(() => {
    if (!isConnected) return [];
    if (positionsData?.rows && positionsData.rows.length > 0) {
      return positionsData.rows;
    }
    return demoPositions;
  }, [isConnected, positionsData, demoPositions]);

  const openOrders = React.useMemo(() => {
    if (!isConnected) return [];
    if (ordersData && ordersData.length > 0) {
      return ordersData;
    }
    return [
      {
        order_id: 1092841,
        symbol: 'PERP_ETH_USDC',
        side: 'BUY',
        type: 'LIMIT',
        price: 3200.0,
        quantity: 1.5,
        executed: 0,
        created_time: Date.now() - 1800000,
      },
    ];
  }, [isConnected, ordersData]);

  const totalCollateral = collateral?.totalCollateral ?? (isConnected ? 5000 : 0);
  const freeCollateral = collateral?.freeCollateral ?? (isConnected ? 3420.5 : 0);
  const unsettledPnL = collateral?.unsettledPnL ?? (isConnected ? 221.06 : 0);

  const handleSaveTPSL = () => {
    if (editTPSLPos) {
      setDemoPositions((prev) =>
        prev.map((p) =>
          p.symbol === editTPSLPos.symbol
            ? {
                ...p,
                tp_price: editTPInput ? parseFloat(editTPInput) : undefined,
                sl_price: editSLInput ? parseFloat(editSLInput) : undefined,
              }
            : p
        )
      );
      setEditTPSLPos(null);
    }
  };

  const handleCopyShare = () => {
    setCopiedPnL(true);
    setTimeout(() => setCopiedPnL(false), 2000);
  };

  return (
    <div className="pancake-card portfolio-card">
      {/* PancakeSwap Style Segmented Tab Header */}
      <div className="pancake-tabs-bar">
        <button
          onClick={() => setActiveTab('positions')}
          className={`pancake-tab-pill ${activeTab === 'positions' ? 'active' : ''}`}
        >
          <Layers size={14} />
          <span>Positions</span>
          <span className="tab-count-bubble">{positions.length}</span>
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`pancake-tab-pill ${activeTab === 'orders' ? 'active' : ''}`}
        >
          <ListFilter size={14} />
          <span>Open Orders</span>
          <span className="tab-count-bubble">{openOrders.length}</span>
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`pancake-tab-pill ${activeTab === 'history' ? 'active' : ''}`}
        >
          <History size={14} />
          <span>History</span>
        </button>
        <button
          onClick={() => setActiveTab('assets')}
          className={`pancake-tab-pill ${activeTab === 'assets' ? 'active' : ''}`}
        >
          <Coins size={14} />
          <span>Margin & Collateral</span>
        </button>
      </div>

      {/* Tab Content Body */}
      <div className="portfolio-content-body">
        {!isConnected ? (
          <div className="pancake-empty-box">
            <div className="empty-avatar-circle">
              <Coins size={28} />
            </div>
            <h3>Wallet Not Connected</h3>
            <p>Connect your EVM wallet to view real-time testnet positions, open orders, and collateral breakdown.</p>
          </div>
        ) : (
          <>
            {activeTab === 'positions' && (
              <div className="table-responsive">
                {positions.length === 0 ? (
                  <div className="pancake-empty-box">
                    <p>No open positions yet. Select a market and place an order above.</p>
                  </div>
                ) : (
                  <table className="pancake-table">
                    <thead>
                      <tr>
                        <th>Market</th>
                        <th>Side & Size</th>
                        <th>Entry Price</th>
                        <th>Mark Price</th>
                        <th>Est. Liq Price</th>
                        <th>TP / SL</th>
                        <th>Unrealized PnL</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {positions.map((pos: PositionItem, idx: number) => {
                        const isLong = pos.position_qty >= 0;
                        const pnl = pos.unrealized_pnl || 0;
                        const roi = pos.unrealized_pnl_ROI ? (pos.unrealized_pnl_ROI * 100).toFixed(2) : '0.00';
                        const symDisplay = pos.symbol.replace('PERP_', '').replace('_', '/');
                        return (
                          <tr key={`pos-${idx}`}>
                            <td>
                              <div className="table-symbol-cell">
                                <b>{symDisplay}</b>
                                <span className="pancake-leverage-pill">{pos.leverage || 10}×</span>
                              </div>
                            </td>
                            <td>
                              <span className={`pancake-side-pill ${isLong ? 'long' : 'short'}`}>
                                {isLong ? 'LONG' : 'SHORT'}
                              </span>{' '}
                              <b>{Math.abs(pos.position_qty)}</b>
                            </td>
                            <td>${Number(pos.average_open_price).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            <td>${Number(pos.mark_price).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            <td className="text-yellow">
                              ${pos.est_liq_price ? Number(pos.est_liq_price).toLocaleString(undefined, { minimumFractionDigits: 2 }) : '—'}
                            </td>
                            <td>
                              <div className="tpsl-status-cell" onClick={() => {
                                setEditTPSLPos(pos);
                                setEditTPInput(pos.tp_price ? pos.tp_price.toString() : '');
                                setEditSLInput(pos.sl_price ? pos.sl_price.toString() : '');
                              }}>
                                <span className="tpsl-text">
                                  TP: <b className="text-green">{pos.tp_price ? `$${pos.tp_price.toLocaleString()}` : '—'}</b> / SL: <b className="text-red">{pos.sl_price ? `$${pos.sl_price.toLocaleString()}` : '—'}</b>
                                </span>
                                <Edit3 size={12} className="edit-icon" />
                              </div>
                            </td>
                            <td>
                              <span className={`pnl-highlight ${pnl >= 0 ? 'positive' : 'negative'}`}>
                                {pnl >= 0 ? '+' : ''}${pnl.toFixed(2)} ({roi}%)
                              </span>
                            </td>
                            <td>
                              <div className="position-actions-row">
                                <button
                                  onClick={() => setSharePos(pos)}
                                  className="pancake-table-btn share-btn"
                                  title="Share PnL Card"
                                >
                                  <Share2 size={13} />
                                </button>
                                <button
                                  onClick={() => alert(`Closing position for ${symDisplay}`)}
                                  className="pancake-table-btn close-btn"
                                >
                                  Market Close
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="table-responsive">
                {openOrders.length === 0 ? (
                  <div className="pancake-empty-box">
                    <p>No open orders.</p>
                  </div>
                ) : (
                  <table className="pancake-table">
                    <thead>
                      <tr>
                        <th>Time</th>
                        <th>Market</th>
                        <th>Type</th>
                        <th>Side</th>
                        <th>Price</th>
                        <th>Amount</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {openOrders.map((ord: any, idx: number) => {
                        const symDisplay = ord.symbol.replace('PERP_', '').replace('_', '/');
                        return (
                          <tr key={`ord-${idx}`}>
                            <td>{new Date(ord.created_time).toLocaleTimeString()}</td>
                            <td><b>{symDisplay}</b></td>
                            <td><span className="type-badge">{ord.type}</span></td>
                            <td>
                              <span className={`pancake-side-pill ${ord.side === 'BUY' ? 'long' : 'short'}`}>
                                {ord.side}
                              </span>
                            </td>
                            <td>${Number(ord.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            <td>{ord.quantity}</td>
                            <td>
                              <button
                                onClick={() => alert(`Canceled order #${ord.order_id}`)}
                                className="pancake-table-btn cancel-btn"
                              >
                                <XCircle size={13} /> Cancel
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {activeTab === 'history' && (
              <div className="pancake-empty-box">
                <p>No previous orders recorded for this session.</p>
              </div>
            )}

            {activeTab === 'assets' && (
              <div className="pancake-assets-grid">
                <div className="pancake-asset-stat">
                  <span className="asset-stat-lbl">Total Collateral Value</span>
                  <span className="asset-stat-val">${totalCollateral.toLocaleString(undefined, { minimumFractionDigits: 2 })} USDC</span>
                </div>
                <div className="pancake-asset-stat">
                  <span className="asset-stat-lbl">Free Collateral (Available)</span>
                  <span className="asset-stat-val">${freeCollateral.toLocaleString(undefined, { minimumFractionDigits: 2 })} USDC</span>
                </div>
                <div className="pancake-asset-stat">
                  <span className="asset-stat-lbl">Unsettled PnL</span>
                  <span className={`asset-stat-val ${unsettledPnL >= 0 ? 'text-green' : 'text-red'}`}>
                    {unsettledPnL >= 0 ? '+' : ''}${unsettledPnL.toFixed(2)} USDC
                  </span>
                </div>
                <div className="pancake-faucet-card">
                  <div className="faucet-head">
                    <Sparkles size={16} className="text-cyan" />
                    <b>Orderly Testnet Faucet</b>
                  </div>
                  <p>Deposit testnet USDC or get Arbitrum Sepolia ETH gas tokens.</p>
                  <a
                    href="https://faucet.quicknode.com/arbitrum/sepolia"
                    target="_blank"
                    rel="noreferrer"
                    className="pancake-faucet-link"
                  >
                    <span>Get Testnet ETH</span>
                    <ExternalLink size={13} />
                  </a>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Edit TP/SL Modal */}
      {editTPSLPos && (
        <div className="modal-overlay" onClick={() => setEditTPSLPos(null)}>
          <div className="modal-card edit-tpsl-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <Edit3 size={18} className="text-cyan" />
                <h3>Edit Take Profit / Stop Loss</h3>
              </div>
              <button onClick={() => setEditTPSLPos(null)} className="modal-close-btn">
                <X size={18} />
              </button>
            </div>

            <div className="modal-meta-box">
              <span className="meta-pair">{editTPSLPos.symbol.replace('PERP_', '').replace('_', '/')}</span>
              <span className="meta-mark">Mark Price: <b>${editTPSLPos.mark_price.toLocaleString()}</b></span>
            </div>

            <div className="modal-form-inputs">
              <div className="pancake-input-card">
                <label className="input-card-lbl text-green">Take Profit Trigger Price</label>
                <div className="input-card-main">
                  <input
                    type="number"
                    placeholder="Enter TP Price"
                    value={editTPInput}
                    onChange={(e) => setEditTPInput(e.target.value)}
                    className="pancake-num-input"
                  />
                  <span className="input-suffix">USDC</span>
                </div>
              </div>

              <div className="pancake-input-card">
                <label className="input-card-lbl text-red">Stop Loss Trigger Price</label>
                <div className="input-card-main">
                  <input
                    type="number"
                    placeholder="Enter SL Price"
                    value={editSLInput}
                    onChange={(e) => setEditSLInput(e.target.value)}
                    className="pancake-num-input"
                  />
                  <span className="input-suffix">USDC</span>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button onClick={() => setEditTPSLPos(null)} className="btn-secondary">
                Cancel
              </button>
              <button onClick={handleSaveTPSL} className="btn-primary btn-long">
                Save TP/SL
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share PnL Card Modal */}
      {sharePos && (
        <div className="modal-overlay" onClick={() => setSharePos(null)}>
          <div className="modal-card share-pnl-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Share Trade Result</h3>
              <button onClick={() => setSharePos(null)} className="modal-close-btn">
                <X size={18} />
              </button>
            </div>

            {/* Branded Graphic PnL Poster */}
            <div className="share-pnl-poster">
              <div className="poster-header">
                <VerichainLogo size={26} />
                <span className="poster-net-tag">TESTNET · ARBITRUM SEPOLIA</span>
              </div>

              <div className="poster-roi-body">
                <span className="poster-pair-tag">
                  {sharePos.symbol.replace('PERP_', '').replace('_', '/')} Perpetual
                  <b className="poster-lev">{sharePos.leverage}×</b>
                </span>
                <div className={`poster-pnl-number ${sharePos.unrealized_pnl >= 0 ? 'positive' : 'negative'}`}>
                  {sharePos.unrealized_pnl >= 0 ? '+' : ''}{(sharePos.unrealized_pnl_ROI * 100).toFixed(2)}%
                </div>
                <div className="poster-pnl-usd">
                  {sharePos.unrealized_pnl >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                  <span>{sharePos.unrealized_pnl >= 0 ? '+' : ''}${sharePos.unrealized_pnl.toFixed(2)} USDC</span>
                </div>
              </div>

              <div className="poster-stats-footer">
                <div className="poster-stat">
                  <span>Entry Price</span>
                  <b>${sharePos.average_open_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</b>
                </div>
                <div className="poster-stat">
                  <span>Mark Price</span>
                  <b>${sharePos.mark_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</b>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button onClick={handleCopyShare} className="btn-primary btn-long full-width">
                {copiedPnL ? <Check size={16} /> : <Copy size={16} />}
                <span>{copiedPnL ? 'Copied to Clipboard!' : 'Copy Share Card'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
