'use client';

import { useState } from 'react';
import { useAccount, useOrderStream, usePortfolio, usePositionClose, usePositionStream } from '@orderly.network/hooks';
import { AccountStatusEnum, OrderStatus, OrderType, type API } from '@orderly.network/types';
import { Coins, History, Layers, ListFilter, XCircle } from 'lucide-react';
import { formatUsd } from '@/lib/dex/adapters';

type PortfolioTab = 'positions' | 'orders' | 'history' | 'assets';

function ClosePositionButton({ position }: { position: API.PositionExt }) {
  const close = usePositionClose({ position, order: { type: OrderType.MARKET, quantity: String(Math.abs(position.position_qty)), price: '' } });
  const [error, setError] = useState<string | null>(null);
  return <><button disabled={close.isMutating} className="cb-table-action-btn danger" onClick={() => close.submit().catch((cause) => setError(cause instanceof Error ? cause.message : 'Close rejected'))}><XCircle size={13} />{close.isMutating ? 'Closing…' : 'Close'}</button>{error && <span className="dex-inline-error">{error}</span>}</>;
}

export function PortfolioPanel({ initialTab = 'positions' }: { initialTab?: 'positions' | 'orders' }) {
  const { state } = useAccount();
  const [activeTab, setActiveTab] = useState<PortfolioTab>(initialTab);
  const [{ rows: positions }, , positionState] = usePositionStream('all', { includedPendingOrder: true });
  const [orders, orderActions] = useOrderStream({ status: OrderStatus.INCOMPLETE, size: 100 }, { keeplive: true });
  const portfolio = usePortfolio();
  const [actionError, setActionError] = useState<string | null>(null);
  const enabled = state.status >= AccountStatusEnum.SignedIn;
  const tabs: { id: PortfolioTab; label: string; icon: typeof Layers; count?: number }[] = [
    { id: 'positions', label: 'Positions', icon: Layers, count: positions.length },
    { id: 'orders', label: 'Open Orders', icon: ListFilter, count: orders?.length ?? 0 },
    { id: 'history', label: 'History', icon: History },
    { id: 'assets', label: 'Margin & Collateral', icon: Coins },
  ];

  return <section className="cb-portfolio-panel">
    <div className="cb-portfolio-tabs-bar"><div className="cb-port-tabs-left">{tabs.map(({ id, label, icon: Icon, count }) => <button key={id} onClick={() => setActiveTab(id)} className={`cb-port-tab-pill ${activeTab === id ? 'active' : ''}`}><Icon size={14} />{label}{count !== undefined && <span className="cb-port-tab-badge">{count}</span>}</button>)}</div>
      <div className="cb-port-balance-quick"><span className="cb-bal-lbl">Equity</span><span className="cb-bal-val font-mono">{enabled ? formatUsd(Number(portfolio.totalValue?.toString() ?? 0)) : '—'}</span><span className="cb-bal-div">•</span><span className="cb-bal-lbl">Available</span><span className="cb-bal-val font-mono">{enabled ? formatUsd(Number(portfolio.freeCollateral.toString())) : '—'}</span></div>
    </div>
    {!enabled ? <div className="cb-port-empty"><WalletGate /></div> : activeTab === 'positions' ? <div className="cb-table-wrap">
      {positionState.isLoading ? <div className="cb-port-empty">Loading live positions…</div> : positions.length === 0 ? <div className="cb-port-empty">No open positions.</div> : <table className="cb-data-table"><thead><tr><th>Market</th><th>Size</th><th>Entry / Mark</th><th>Unrealized PnL</th><th>Liquidation</th><th>TP / SL</th><th /></tr></thead><tbody>{positions.map((position) => <tr key={`${position.symbol}-${position.margin_mode}`}><td>{position.symbol}</td><td className={position.position_qty >= 0 ? 'text-green' : 'text-red'}>{position.position_qty}</td><td>{formatUsd(position.average_open_price)} / {formatUsd(position.mark_price)}</td><td className={position.unrealized_pnl >= 0 ? 'text-green' : 'text-red'}>{formatUsd(position.unrealized_pnl)} ({(position.unrealized_pnl_ROI * 100).toFixed(2)}%)</td><td>{position.est_liq_price ? formatUsd(position.est_liq_price) : '—'}</td><td>{position.full_tp_sl?.tp_trigger_price ?? '—'} / {position.full_tp_sl?.sl_trigger_price ?? '—'}</td><td><ClosePositionButton position={position} /></td></tr>)}</tbody></table>}
    </div> : activeTab === 'orders' ? <div className="cb-table-wrap">{orderActions.isLoading ? <div className="cb-port-empty">Loading live orders…</div> : !orders?.length ? <div className="cb-port-empty">No open orders.</div> : <table className="cb-data-table"><thead><tr><th>Market</th><th>Side / Type</th><th>Price</th><th>Quantity</th><th>Filled</th><th /></tr></thead><tbody>{orders.map((order: any) => <tr key={order.order_id}><td>{order.symbol}</td><td className={order.side === 'BUY' ? 'text-green' : 'text-red'}>{order.side} · {order.type ?? order.order_type}</td><td>{order.price ?? order.order_price ?? 'Market'}</td><td>{order.quantity ?? order.order_quantity}</td><td>{order.executed ?? order.total_executed_quantity ?? 0}</td><td><button className="cb-table-action-btn danger" onClick={() => orderActions.cancelOrder(Number(order.order_id), order.symbol).catch((cause) => setActionError(cause instanceof Error ? cause.message : 'Cancel rejected'))}>Cancel</button></td></tr>)}</tbody></table>}</div>
      : activeTab === 'assets' ? <div className="dex-metric-grid"><div className="dex-metric"><span>Total collateral</span><strong>{formatUsd(Number(portfolio.totalCollateral.toString()))}</strong></div><div className="dex-metric"><span>Free collateral</span><strong>{formatUsd(Number(portfolio.freeCollateral.toString()))}</strong></div><div className="dex-metric"><span>Unsettled PnL</span><strong>{formatUsd(portfolio.unsettledPnL)}</strong></div>{portfolio.holding?.map((holding) => <div className="dex-metric" key={holding.token}><span>{holding.token}</span><strong>{holding.holding}</strong></div>)}</div>
      : <div className="cb-port-empty">Full order, position, funding and transfer history is available in Portfolio.</div>}
    {actionError && <div className="dex-inline-error" role="alert">{actionError}</div>}
  </section>;
}

function WalletGate() {
  return <div><strong>Wallet and Orderly key required</strong><p>Connect on Arbitrum Sepolia and enable trading to load private account data.</p></div>;
}
