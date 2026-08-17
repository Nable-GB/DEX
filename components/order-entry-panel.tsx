'use client';

import React, { useState, useEffect } from 'react';
import { useAccount, useCollateral, useLeverage } from '@orderly.network/hooks';
import { AccountStatusEnum } from '@orderly.network/types';
import { MarketInfo } from './market-header';
import { TestnetSafeguardModal, OrderPreviewDetails } from './testnet-safeguard-modal';
import { ShieldCheck, Zap, Info, ChevronDown, ChevronUp, CheckSquare, Square, Target, ShieldAlert } from 'lucide-react';

interface OrderEntryPanelProps {
  market: MarketInfo;
  selectedPrice?: number | null;
  onOrderSubmitted?: () => void;
}

export function OrderEntryPanel({ market, selectedPrice }: OrderEntryPanelProps) {
  const { state, account } = useAccount();
  const collateral = useCollateral();
  const leverageHook = useLeverage();

  const [side, setSide] = useState<'Long' | 'Short'>('Long');
  const [orderType, setOrderType] = useState<'Market' | 'Limit'>('Market');
  const [priceInput, setPriceInput] = useState<string>('');
  const [sizeInput, setSizeInput] = useState<string>('0.05');
  const [leverage, setLeverage] = useState<number>(5);
  const [isSafeguardOpen, setIsSafeguardOpen] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState<boolean>(true);

  // TP / SL State
  const [enableTPSL, setEnableTPSL] = useState<boolean>(false);
  const [tpPrice, setTpPrice] = useState<string>('');
  const [slPrice, setSlPrice] = useState<string>('');

  // Sync selected price from order book if clicked
  useEffect(() => {
    if (selectedPrice && selectedPrice > 0) {
      setOrderType('Limit');
      setPriceInput(selectedPrice.toString());
    }
  }, [selectedPrice]);

  // Adjust max leverage if market limit is lower
  useEffect(() => {
    if (leverage > market.maxLeverage) {
      setLeverage(market.maxLeverage);
    }
  }, [market, leverage]);

  // Auto-fill suggested TP/SL when toggled
  useEffect(() => {
    if (enableTPSL && (!tpPrice || !slPrice)) {
      const basePrice = market.price;
      if (side === 'Long') {
        if (!tpPrice) setTpPrice((basePrice * 1.05).toFixed(2));
        if (!slPrice) setSlPrice((basePrice * 0.96).toFixed(2));
      } else {
        if (!tpPrice) setTpPrice((basePrice * 0.95).toFixed(2));
        if (!slPrice) setSlPrice((basePrice * 1.04).toFixed(2));
      }
    }
  }, [enableTPSL, side, market.price, tpPrice, slPrice]);

  const activePrice = orderType === 'Limit' && parseFloat(priceInput) > 0
    ? parseFloat(priceInput)
    : market.price;

  const numSize = parseFloat(sizeInput) || 0;
  const notionalValue = numSize * activePrice;
  const marginRequired = leverage > 0 ? notionalValue / leverage : 0;

  // Estimated Liquidation Price Calculation
  const estLiqPrice = React.useMemo(() => {
    if (numSize <= 0 || leverage <= 0 || activePrice <= 0) return 0;
    const maintenanceMarginRatio = 0.05; // 5% MMR for testnet
    if (side === 'Long') {
      return activePrice * (1 - (1 / leverage) + maintenanceMarginRatio);
    } else {
      return activePrice * (1 + (1 / leverage) - maintenanceMarginRatio);
    }
  }, [side, activePrice, leverage, numSize]);

  // TP/SL estimated gains and losses
  const numTp = parseFloat(tpPrice) || 0;
  const numSl = parseFloat(slPrice) || 0;
  const estProfit = numTp > 0 && numSize > 0
    ? side === 'Long'
      ? (numTp - activePrice) * numSize
      : (activePrice - numTp) * numSize
    : 0;

  const estLoss = numSl > 0 && numSize > 0
    ? side === 'Long'
      ? (activePrice - numSl) * numSize
      : (numSl - activePrice) * numSize
    : 0;

  // Available free collateral (USDC)
  const availableUSDC = collateral?.freeCollateral ?? 2500;

  // Set size from quick percentage buttons
  const handleQuickPercent = (percent: number) => {
    if (availableUSDC > 0 && activePrice > 0) {
      const purchasingPower = availableUSDC * leverage;
      const targetNotional = (purchasingPower * percent) / 100;
      const calculatedSize = targetNotional / activePrice;
      const precision = market.base === 'BTC' ? 3 : market.base === 'ETH' ? 2 : 1;
      setSizeInput(calculatedSize.toFixed(precision));
    }
  };

  const handleOpenSafeguard = () => {
    if (state.status === AccountStatusEnum.NotConnected || !state.address) {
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
        alert('Please connect your EVM wallet first.');
      }
      return;
    }

    if (numSize <= 0) {
      alert('Please enter a valid order size.');
      return;
    }

    setIsSafeguardOpen(true);
  };

  const handleConfirmOrder = async () => {
    setSubmitting(true);
    setSubmitMessage(null);

    try {
      // Simulate Order submission via Orderly Network testnet
      await new Promise((resolve) => setTimeout(resolve, 800));

      const tpSlNote = enableTPSL ? ` with TP ($${tpPrice}) / SL ($${slPrice})` : '';
      setSubmitMessage(`🎉 Testnet ${side} order of ${numSize} ${market.base}${tpSlNote} submitted successfully!`);
      setIsSafeguardOpen(false);
      setSizeInput('');
    } catch (err: any) {
      console.error('Order submission error:', err);
      setSubmitMessage(`❌ Order failed: ${err.message || 'Unknown error'}`);
    } finally {
      setSubmitting(false);
      setTimeout(() => setSubmitMessage(null), 5000);
    }
  };

  const orderPreview: OrderPreviewDetails = {
    market,
    side,
    orderType,
    price: activePrice,
    size: numSize,
    leverage,
    notionalValue,
    marginRequired,
    estLiqPrice,
  };

  const isConnected = state.status > AccountStatusEnum.NotConnected && !!state.address;
  const isLong = side === 'Long';

  return (
    <div className="pancake-card order-card">
      {/* PancakeSwap Style Long / Short Segmented Pill Switcher */}
      <div className="pancake-side-switcher">
        <button
          onClick={() => setSide('Long')}
          className={`pancake-side-btn long ${isLong ? 'active' : ''}`}
        >
          <span className="side-title">Long / Buy</span>
        </button>
        <button
          onClick={() => setSide('Short')}
          className={`pancake-side-btn short ${!isLong ? 'active' : ''}`}
        >
          <span className="side-title">Short / Sell</span>
        </button>
      </div>

      {/* Market / Limit Switcher Pills */}
      <div className="pancake-type-switcher">
        <button
          onClick={() => setOrderType('Market')}
          className={`pancake-type-pill ${orderType === 'Market' ? 'active' : ''}`}
        >
          Market Order
        </button>
        <button
          onClick={() => {
            setOrderType('Limit');
            if (!priceInput) setPriceInput(market.price.toString());
          }}
          className={`pancake-type-pill ${orderType === 'Limit' ? 'active' : ''}`}
        >
          Limit Order
        </button>
      </div>

      {/* Limit Price Inset Input */}
      {orderType === 'Limit' && (
        <div className="pancake-input-card">
          <div className="input-card-top">
            <span className="input-card-lbl">Limit Price</span>
            <span className="input-helper-link" onClick={() => setPriceInput(market.price.toString())}>
              Mark: ${market.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="input-card-main">
            <input
              type="number"
              placeholder={market.price.toString()}
              value={priceInput}
              onChange={(e) => setPriceInput(e.target.value)}
              className="pancake-num-input"
            />
            <div className="input-token-badge">
              <span>USDC</span>
            </div>
          </div>
        </div>
      )}

      {/* Order Size Inset Input Box */}
      <div className="pancake-input-card">
        <div className="input-card-top">
          <span className="input-card-lbl">Order Size ({isLong ? 'Buy' : 'Sell'})</span>
          <div className="balance-info">
            <span>Free: <b>${availableUSDC.toLocaleString(undefined, { minimumFractionDigits: 2 })}</b></span>
            <button type="button" onClick={() => handleQuickPercent(100)} className="max-chip-btn">MAX</button>
          </div>
        </div>
        <div className="input-card-main">
          <input
            type="number"
            step="0.01"
            placeholder="0.00"
            value={sizeInput}
            onChange={(e) => setSizeInput(e.target.value)}
            className="pancake-num-input"
          />
          <div className="input-token-badge">
            <div className={`token-mini-dot ${market.base.toLowerCase()}`} />
            <span>{market.base}</span>
          </div>
        </div>
        <div className="input-card-sub">
          <span>~${notionalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })} USD</span>
        </div>
      </div>

      {/* Percentage Pill Chips */}
      <div className="pancake-percent-chips">
        {[25, 50, 75, 100].map((pct) => (
          <button
            key={pct}
            type="button"
            onClick={() => handleQuickPercent(pct)}
            className="pancake-chip"
          >
            {pct === 100 ? 'Max' : `${pct}%`}
          </button>
        ))}
      </div>

      {/* Leverage Slider Card */}
      <div className="pancake-leverage-box">
        <div className="leverage-top">
          <span className="leverage-lbl">
            <Zap size={14} className="text-cyan" /> Leverage Exposure
          </span>
          <span className="leverage-badge">{leverage}×</span>
        </div>
        <input
          type="range"
          min="1"
          max={market.maxLeverage}
          step="1"
          value={leverage}
          onChange={(e) => setLeverage(Number(e.target.value))}
          className="pancake-range-slider"
        />
        <div className="leverage-steps">
          <span>1×</span>
          <span>{Math.floor(market.maxLeverage * 0.25)}×</span>
          <span>{Math.floor(market.maxLeverage * 0.5)}×</span>
          <span>{market.maxLeverage}×</span>
        </div>
      </div>

      {leverage >= 10 && (
        <div className="pancake-alert-box warning">
          <Info size={14} />
          <span>High leverage exposure ($\ge 10\times$) increases liquidation risk.</span>
        </div>
      )}

      {/* TP / SL Toggle & Inputs */}
      <div className="pancake-tpsl-section">
        <div className="tpsl-toggle-bar" onClick={() => setEnableTPSL(!enableTPSL)}>
          <div className="tpsl-checkbox">
            {enableTPSL ? <CheckSquare size={16} className="text-cyan" /> : <Square size={16} className="text-muted" />}
            <span className="tpsl-label">Take Profit / Stop Loss (TP/SL)</span>
          </div>
          <span className="tpsl-badge">{enableTPSL ? 'Enabled' : 'Optional'}</span>
        </div>

        {enableTPSL && (
          <div className="tpsl-inputs-grid">
            <div className="tpsl-field">
              <div className="tpsl-field-head">
                <span className="text-green"><Target size={12} /> Take Profit Price</span>
                {estProfit > 0 && <small className="text-green">+${estProfit.toFixed(2)}</small>}
              </div>
              <div className="tpsl-input-wrap">
                <input
                  type="number"
                  placeholder="TP Price"
                  value={tpPrice}
                  onChange={(e) => setTpPrice(e.target.value)}
                />
                <span>USDC</span>
              </div>
            </div>

            <div className="tpsl-field">
              <div className="tpsl-field-head">
                <span className="text-red"><ShieldAlert size={12} /> Stop Loss Price</span>
                {estLoss > 0 && <small className="text-red">-${estLoss.toFixed(2)}</small>}
              </div>
              <div className="tpsl-input-wrap">
                <input
                  type="number"
                  placeholder="SL Price"
                  value={slPrice}
                  onChange={(e) => setSlPrice(e.target.value)}
                />
                <span>USDC</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Summary Accordion Details */}
      <div className="pancake-summary-box">
        <div className="summary-toggle-row" onClick={() => setShowDetails(!showDetails)}>
          <span className="summary-title">Order Breakdown</span>
          <div className="toggle-meta">
            <span>Margin: <b>${marginRequired.toFixed(2)}</b></span>
            {showDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </div>
        </div>

        {showDetails && (
          <div className="summary-expanded-content">
            <div className="pancake-detail-row">
              <span>Position Notional</span>
              <b>${notionalValue.toLocaleString(undefined, { minimumFractionDigits: 2 })} USDC</b>
            </div>
            <div className="pancake-detail-row">
              <span>Initial Margin</span>
              <b>${marginRequired.toLocaleString(undefined, { minimumFractionDigits: 2 })} USDC</b>
            </div>
            <div className="pancake-detail-row">
              <span>Est. Liquidation Price</span>
              <b className="text-yellow">
                ${estLiqPrice > 0 ? estLiqPrice.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '—'}
              </b>
            </div>
            <div className="pancake-detail-row">
              <span>Orderly Trading Fee (0.04%)</span>
              <b>~${(notionalValue * 0.0004).toFixed(3)} USDC</b>
            </div>
          </div>
        )}
      </div>

      {/* Big PancakeSwap Style CTA Button */}
      <button
        onClick={handleOpenSafeguard}
        id="submit-order-btn"
        className={`pancake-cta-btn ${isLong ? 'long' : 'short'}`}
      >
        <ShieldCheck size={18} />
        <span>
          {isConnected
            ? `${side} ${market.base} (${leverage}×)`
            : 'Connect Wallet to Trade'}
        </span>
      </button>

      {submitMessage && (
        <div className="pancake-toast-alert">
          {submitMessage}
        </div>
      )}

      {/* Testnet Safeguard Modal Gate */}
      <TestnetSafeguardModal
        isOpen={isSafeguardOpen}
        order={orderPreview}
        onConfirm={handleConfirmOrder}
        onClose={() => setIsSafeguardOpen(false)}
        isSubmitting={submitting}
      />
    </div>
  );
}
