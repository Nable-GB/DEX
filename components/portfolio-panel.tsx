'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useAccount, useCollateral, usePositions, useOrderStream } from '@orderly.network/hooks';
import { AccountStatusEnum } from '@orderly.network/types';
import { Layers, ListFilter, History, Coins, ExternalLink, XCircle, Sparkles, Share2, Edit3, X, Check, Copy, TrendingUp, TrendingDown, Wallet, Download, Twitter } from 'lucide-react';
import { VerichainLogo } from './verichain-logo';
import { sounds } from '@/lib/sound-effects';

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
  const { state, account } = useAccount();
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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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
    sounds.playSuccess();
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

  const handleConnectWallet = () => {
    sounds.playClick();
    if (typeof window !== 'undefined' && (window as any).ethereum) {
      (window as any).ethereum.request({ method: 'eth_requestAccounts' }).then((accs: string[]) => {
        if (accs && accs[0]) {
          account.setAddress(accs[0], {
            provider: (window as any).ethereum,
            chain: { id: 421614, namespace: 'evm' as any },
            wallet: { name: 'EVM Wallet' },
          });
        }
      });
    } else {
      alert('Please install MetaMask or an EVM wallet.');
    }
  };

  // Generate Canvas PNG Image
  const generateCanvasImage = () => {
    if (!sharePos || !canvasRef.current) return null;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const width = 1200;
    const height = 630;
    canvas.width = width;
    canvas.height = height;

    // Background Gradient
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#0a0d14');
    bgGrad.addColorStop(0.5, '#0f1422');
    bgGrad.addColorStop(1, '#07090e');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Glow Circles
    const glow1 = ctx.createRadialGradient(200, 150, 10, 200, 150, 400);
    glow1.addColorStop(0, 'rgba(0, 82, 255, 0.25)');
    glow1.addColorStop(1, 'rgba(0, 82, 255, 0)');
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, width, height);

    const glow2 = ctx.createRadialGradient(1000, 500, 10, 1000, 500, 350);
    glow2.addColorStop(0, 'rgba(0, 210, 255, 0.15)');
    glow2.addColorStop(1, 'rgba(0, 210, 255, 0)');
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, width, height);

    // Outer Border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, width - 40, height - 40);

    // Header Logo & Brand
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText('VERICHAIN PRO', 60, 90);

    ctx.fillStyle = '#8a919e';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('ORDERLY TESTNET · ARBITRUM SEPOLIA', 60, 125);

    // Market Pair & Leverage
    const symDisplay = sharePos.symbol.replace('PERP_', '').replace('_', '/');
    ctx.fillStyle = '#00d2ff';
    ctx.font = 'bold 32px sans-serif';
    ctx.fillText(`${symDisplay} PERPETUAL`, 60, 220);

    ctx.fillStyle = '#0052ff';
    ctx.fillRect(400, 192, 70, 34);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(`${sharePos.leverage}×`, 415, 216);

    // Big ROI %
    const isPositive = sharePos.unrealized_pnl >= 0;
    const roiText = `${isPositive ? '+' : ''}${(sharePos.unrealized_pnl_ROI * 100).toFixed(2)}%`;
    ctx.fillStyle = isPositive ? '#00C076' : '#F1465D';
    ctx.font = '900 96px monospace';
    ctx.fillText(roiText, 60, 340);

    // PnL in USDC
    const pnlUsdText = `${isPositive ? '+' : ''}$${sharePos.unrealized_pnl.toFixed(2)} USDC`;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px monospace';
    ctx.fillText(pnlUsdText, 60, 395);

    // Divider Line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, 440);
    ctx.lineTo(width - 60, 440);
    ctx.stroke();

    // Footer Stats: Entry Price & Mark Price
    ctx.fillStyle = '#8a919e';
    ctx.font = '18px sans-serif';
    ctx.fillText('Entry Price', 60, 490);
    ctx.fillText('Mark Price', 380, 490);
    ctx.fillText('Exchange Terminal', 700, 490);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px monospace';
    ctx.fillText(`$${sharePos.average_open_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, 60, 530);
    ctx.fillText(`$${sharePos.mark_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}`, 380, 530);
    ctx.fillStyle = '#00d2ff';
    ctx.fillText('verichain-dex.vercel.app', 700, 530);

    return canvas.toDataURL('image/png');
  };

  const handleDownloadPNG = () => {
    sounds.playSuccess();
    const dataUrl = generateCanvasImage();
    if (!dataUrl || !sharePos) return;

    const link = document.createElement('a');
    link.download = `verichain-pnl-${sharePos.symbol.toLowerCase()}.png`;
    link.href = dataUrl;
    link.click();
  };

  const handleShareToTwitter = () => {
    sounds.playClick();
    if (!sharePos) return;
    const isPositive = sharePos.unrealized_pnl >= 0;
    const roi = (sharePos.unrealized_pnl_ROI * 100).toFixed(2);
    const sym = sharePos.symbol.replace('PERP_', '').replace('_', '/');
    const tweetText = encodeURIComponent(
      `🔥 ${isPositive ? 'Crushed it' : 'Trading'} on @Verichain DEX!\n\n` +
      `🪙 ${sym} Perpetual (${sharePos.leverage}x)\n` +
      `📈 PnL: ${isPositive ? '+' : ''}${roi}% ($${sharePos.unrealized_pnl.toFixed(2)} USDC)\n\n` +
      `Trade self-custodial perpetuals with shared liquidity:`
    );
    const tweetUrl = `https://twitter.com/intent/tweet?text=${tweetText}&url=https://verichain-dex.vercel.app`;
    window.open(tweetUrl, '_blank');
  };

  const handleCopyShare = () => {
    sounds.playSuccess();
    if (sharePos) {
      const isPositive = sharePos.unrealized_pnl >= 0;
      const roi = (sharePos.unrealized_pnl_ROI * 100).toFixed(2);
      const sym = sharePos.symbol.replace('PERP_', '').replace('_', '/');
      const summary = `Verichain Trade Flex: ${sym} (${sharePos.leverage}x) | PnL: ${isPositive ? '+' : ''}${roi}% ($${sharePos.unrealized_pnl.toFixed(2)} USDC) | https://verichain-dex.vercel.app`;
      navigator.clipboard.writeText(summary);
    }
    setCopiedPnL(true);
    setTimeout(() => setCopiedPnL(false), 2000);
  };

  const handleTabSwitch = (tab: PortfolioTab) => {
    sounds.playTab();
    setActiveTab(tab);
  };

  return (
    <div className="cb-portfolio-panel">
      {/* Hidden Canvas for High-Resolution PNG generation */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* Horizontal Tabs Bar */}
      <div className="cb-portfolio-tabs-bar">
        <div className="cb-port-tabs-left">
          <button
            onClick={() => handleTabSwitch('positions')}
            className={`cb-port-tab-pill ${activeTab === 'positions' ? 'active' : ''}`}
          >
            <Layers size={14} />
            <span>Positions</span>
            <span className="cb-port-tab-badge">{positions.length}</span>
          </button>
          <button
            onClick={() => handleTabSwitch('orders')}
            className={`cb-port-tab-pill ${activeTab === 'orders' ? 'active' : ''}`}
          >
            <ListFilter size={14} />
            <span>Open Orders</span>
            <span className="cb-port-tab-badge">{openOrders.length}</span>
          </button>
          <button
            onClick={() => handleTabSwitch('history')}
            className={`cb-port-tab-pill ${activeTab === 'history' ? 'active' : ''}`}
          >
            <History size={14} />
            <span>History</span>
          </button>
          <button
            onClick={() => handleTabSwitch('assets')}
            className={`cb-port-tab-pill ${activeTab === 'assets' ? 'active' : ''}`}
          >
            <Coins size={14} />
            <span>Margin & Collateral</span>
          </button>
        </div>

        <div className="cb-port-balance-quick">
          <span className="cb-bal-lbl">{isConnected ? 'Equity:' : 'Demo Equity:'}</span>
          <span className="cb-bal-val font-mono">${(isConnected ? totalCollateral : 2500).toLocaleString(undefined, { minimumFractionDigits: 2 })} USDC</span>
          <span className="cb-bal-div">•</span>
          <span className="cb-bal-lbl">{isConnected ? 'Available:' : 'Available:'}</span>
          <span className="cb-bal-val font-mono">${(isConnected ? freeCollateral : 2500).toLocaleString(undefined, { minimumFractionDigits: 2 })} USDC</span>
          <span className="cb-bal-div">•</span>
          <span className="cb-bal-lbl">Margin Usage:</span>
          <span className="cb-bal-val font-mono text-green">0.0%</span>
        </div>
      </div>

      {/* Tab Content Body */}
      <div className="cb-port-body">
        {!isConnected ? (
          <div className="cb-port-empty-state">
            <div className="cb-empty-icon-wrap">
              <Wallet size={24} className="text-cyan" />
            </div>
            <h3 className="cb-empty-title">Ready to Trade on Testnet</h3>
            <p className="cb-empty-desc">
              Connect your Web3 EVM wallet on Arbitrum Sepolia to execute real-time orders with zero financial risk.
            </p>
            <div className="cb-empty-badges-row">
              <span className="cb-empty-pill">⚡ Up to 100× Leverage</span>
              <span className="cb-empty-pill">🛡️ Arbitrum Sepolia Testnet</span>
              <span className="cb-empty-pill">💧 Shared Orderly CLOB Liquidity</span>
            </div>
            <button onClick={handleConnectWallet} className="cb-empty-connect-btn">
              <Wallet size={14} />
              <span>Connect Wallet to Trade</span>
            </button>
          </div>
        ) : (
          <>
            {activeTab === 'positions' && (
              <div className="cb-table-responsive">
                {positions.length === 0 ? (
                  <div className="cb-port-empty-state compact">
                    <p className="cb-empty-desc">No open positions yet. Select a market and place an order above.</p>
                  </div>
                ) : (
                  <table className="cb-port-table">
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
                              <div className="cb-symbol-cell">
                                <b>{symDisplay}</b>
                                <span className="cb-table-lev-tag">{pos.leverage || 10}×</span>
                              </div>
                            </td>
                            <td>
                              <span className={`cb-side-tag ${isLong ? 'long' : 'short'}`}>
                                {isLong ? 'LONG' : 'SHORT'}
                              </span>{' '}
                              <b className="font-mono">{Math.abs(pos.position_qty)}</b>
                            </td>
                            <td className="font-mono">${Number(pos.average_open_price).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            <td className="font-mono">${Number(pos.mark_price).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            <td className="font-mono text-yellow">
                              ${pos.est_liq_price ? Number(pos.est_liq_price).toLocaleString(undefined, { minimumFractionDigits: 2 }) : '—'}
                            </td>
                            <td>
                              <div className="cb-tpsl-status-cell" onClick={() => {
                                sounds.playClick();
                                setEditTPSLPos(pos);
                                setEditTPInput(pos.tp_price ? pos.tp_price.toString() : '');
                                setEditSLInput(pos.sl_price ? pos.sl_price.toString() : '');
                              }}>
                                <span className="tpsl-text font-mono">
                                  TP: <b className="text-green">{pos.tp_price ? `$${pos.tp_price.toLocaleString()}` : '—'}</b> / SL: <b className="text-red">{pos.sl_price ? `$${pos.sl_price.toLocaleString()}` : '—'}</b>
                                </span>
                                <Edit3 size={12} className="text-muted" />
                              </div>
                            </td>
                            <td>
                              <span className={`cb-pnl-tag font-mono ${pnl >= 0 ? 'positive' : 'negative'}`}>
                                {pnl >= 0 ? '+' : ''}${pnl.toFixed(2)} ({roi}%)
                              </span>
                            </td>
                            <td>
                              <div className="cb-table-actions">
                                <button
                                  onClick={() => {
                                    sounds.playClick();
                                    setSharePos(pos);
                                  }}
                                  className="cb-table-btn share"
                                  title="Share Viral PnL Card"
                                >
                                  <Share2 size={13} />
                                </button>
                                <button
                                  onClick={() => {
                                    sounds.playOrderSubmit();
                                    alert(`Closing position for ${symDisplay}`);
                                  }}
                                  className="cb-table-btn close"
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
              <div className="cb-table-responsive">
                {openOrders.length === 0 ? (
                  <div className="cb-port-empty-state compact">
                    <p className="cb-empty-desc">No open orders in this session.</p>
                  </div>
                ) : (
                  <table className="cb-port-table">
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
                            <td className="font-mono text-muted">{new Date(ord.created_time).toLocaleTimeString()}</td>
                            <td><b>{symDisplay}</b></td>
                            <td><span className="cb-type-tag">{ord.type}</span></td>
                            <td>
                              <span className={`cb-side-tag ${ord.side === 'BUY' ? 'long' : 'short'}`}>
                                {ord.side}
                              </span>
                            </td>
                            <td className="font-mono">${Number(ord.price).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            <td className="font-mono">{ord.quantity}</td>
                            <td>
                              <button
                                onClick={() => {
                                  sounds.playClick();
                                  alert(`Canceled order #${ord.order_id}`);
                                }}
                                className="cb-table-btn cancel"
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
              <div className="cb-port-empty-state compact">
                <p className="cb-empty-desc">No previous orders recorded for this session.</p>
              </div>
            )}

            {activeTab === 'assets' && (
              <div className="cb-assets-grid">
                <div className="cb-asset-card">
                  <span className="asset-stat-lbl">Total Collateral Value</span>
                  <span className="asset-stat-val font-mono">${totalCollateral.toLocaleString(undefined, { minimumFractionDigits: 2 })} USDC</span>
                </div>
                <div className="cb-asset-card">
                  <span className="asset-stat-lbl">Free Collateral (Available)</span>
                  <span className="asset-stat-val font-mono">${freeCollateral.toLocaleString(undefined, { minimumFractionDigits: 2 })} USDC</span>
                </div>
                <div className="cb-asset-card">
                  <span className="asset-stat-lbl">Unsettled PnL</span>
                  <span className={`asset-stat-val font-mono ${unsettledPnL >= 0 ? 'text-green' : 'text-red'}`}>
                    {unsettledPnL >= 0 ? '+' : ''}${unsettledPnL.toFixed(2)} USDC
                  </span>
                </div>
                <div className="cb-faucet-card">
                  <div className="faucet-head">
                    <Sparkles size={16} className="text-cyan" />
                    <b>Orderly Testnet Faucet</b>
                  </div>
                  <p>Deposit testnet USDC or get Arbitrum Sepolia ETH gas tokens.</p>
                  <a
                    href="https://faucet.quicknode.com/arbitrum/sepolia"
                    target="_blank"
                    rel="noreferrer"
                    className="cb-faucet-link"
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
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <Edit3 size={18} className="text-cyan" />
                <h3>Edit Take Profit / Stop Loss</h3>
              </div>
              <button onClick={() => setEditTPSLPos(null)} className="modal-close-btn">
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              <div className="modal-meta-box">
                <span className="meta-pair">{editTPSLPos.symbol.replace('PERP_', '').replace('_', '/')}</span>
                <span className="meta-mark">Mark Price: <b>${editTPSLPos.mark_price.toLocaleString()}</b></span>
              </div>

              <div className="modal-form-group">
                <label className="text-green font-bold">Take Profit Trigger Price (USDC)</label>
                <input
                  type="number"
                  placeholder="Enter TP Price"
                  value={editTPInput}
                  onChange={(e) => setEditTPInput(e.target.value)}
                  className="modal-form-input font-mono"
                />
              </div>

              <div className="modal-form-group">
                <label className="text-red font-bold">Stop Loss Trigger Price (USDC)</label>
                <input
                  type="number"
                  placeholder="Enter SL Price"
                  value={editSLInput}
                  onChange={(e) => setEditSLInput(e.target.value)}
                  className="modal-form-input font-mono"
                />
              </div>

              <div className="hero-cta-group">
                <button onClick={() => setEditTPSLPos(null)} className="hero-secondary-btn" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button onClick={handleSaveTPSL} className="hero-primary-btn" style={{ flex: 1, justifyContent: 'center' }}>
                  Save TP/SL
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Share Viral PnL Card Modal with Canvas PNG Download & Share to X */}
      {sharePos && (
        <div className="modal-overlay" onClick={() => setSharePos(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <Share2 size={18} className="text-cyan" />
                <h3>Share Trade Flex (Viral PnL Poster)</h3>
              </div>
              <button onClick={() => setSharePos(null)} className="modal-close-btn">
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              {/* Branded Graphic PnL Poster Preview */}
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

              {/* Action Buttons: Download PNG, Share to X, Copy Summary */}
              <div className="cb-share-actions-grid">
                <button onClick={handleDownloadPNG} className="hero-primary-btn" style={{ flex: 1, justifyContent: 'center' }}>
                  <Download size={15} />
                  <span>Download PNG</span>
                </button>

                <button onClick={handleShareToTwitter} className="cb-twitter-btn" style={{ flex: 1, justifyContent: 'center' }}>
                  <Twitter size={15} />
                  <span>Share to X</span>
                </button>

                <button onClick={handleCopyShare} className="hero-secondary-btn" style={{ flex: 1, justifyContent: 'center' }}>
                  {copiedPnL ? <Check size={15} className="text-green" /> : <Copy size={15} />}
                  <span>{copiedPnL ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
