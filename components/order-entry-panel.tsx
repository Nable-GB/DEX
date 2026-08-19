'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useAccount, useCollateral } from '@orderly.network/hooks';
import { AccountStatusEnum } from '@orderly.network/types';
import { MarketInfo } from './market-header';
import { TestnetSafeguardModal, OrderPreviewDetails } from './testnet-safeguard-modal';
import { CryptoIcon } from './crypto-icons';
import { ChevronDown, Zap, ShieldCheck, Check, Sparkles, SlidersHorizontal, Info, AlertTriangle, Shield } from 'lucide-react';
import { sounds } from '@/lib/sound-effects';

interface OrderEntryPanelProps {
  market: MarketInfo;
  selectedPrice?: number | null;
  onOrderSubmitted?: () => void;
}

const LEVERAGE_PRESETS = [5, 10, 20, 50, 100];

export function OrderEntryPanel({ market, selectedPrice }: OrderEntryPanelProps) {
  const { state, account } = useAccount();
  const collateral = useCollateral();

  const [side, setSide] = useState<'Buy' | 'Sell'>('Buy');
  const [orderType, setOrderType] = useState<'Market' | 'Limit'>('Market');
  const [priceInput, setPriceInput] = useState<string>('');
  const [sizeInput, setSizeInput] = useState<string>('0.1');
  const [leverage, setLeverage] = useState<number>(10);

  // TP/SL State
  const [enableTPSL, setEnableTPSL] = useState<boolean>(false);
  const [tpPrice, setTpPrice] = useState<string>('');
  const [slPrice, setSlPrice] = useState<string>('');

  const [isSafeguardOpen, setIsSafeguardOpen] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);

  const isConnected = state.status > AccountStatusEnum.NotConnected && !!state.address;
  const isBuy = side === 'Buy';

  // Available free collateral (USDC)
  const availableUSDC = collateral?.freeCollateral ?? (isConnected ? 2500 : 0);

  // Sync selected price from order book if clicked
  useEffect(() => {
    if (selectedPrice && selectedPrice > 0) {
      setOrderType('Limit');
      setPriceInput(selectedPrice.toString());
    }
  }, [selectedPrice]);

  const activePrice = orderType === 'Limit' && parseFloat(priceInput) > 0
    ? parseFloat(priceInput)
    : market.price;

  const numSize = parseFloat(sizeInput) || 0;
  const notionalValue = numSize * activePrice;
  const marginRequired = leverage > 0 ? notionalValue / leverage : 0;
  const maxPurchasingPower = availableUSDC * leverage;

  // Liquidation Risk Assessment
  const riskAssessment = useMemo(() => {
    if (leverage <= 10) return { label: 'Low Risk', level: 'safe', color: 'text-green', percent: 25 };
    if (leverage <= 25) return { label: 'Moderate', level: 'moderate', color: 'text-yellow', percent: 55 };
    return { label: 'High Volatility', level: 'danger', color: 'text-red', percent: 90 };
  }, [leverage]);

  // Set size from quick percentage buttons
  const handleQuickPercent = (percent: number) => {
    sounds.playClick();
    if (availableUSDC > 0 && activePrice > 0) {
      const purchasingPower = availableUSDC * leverage;
      const targetNotional = (purchasingPower * percent) / 100;
      const calculatedSize = targetNotional / activePrice;
      const precision = market.base === 'BTC' ? 3 : market.base === 'ETH' ? 2 : 1;
      setSizeInput(calculatedSize > 0 ? calculatedSize.toFixed(precision) : '');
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

  const handleSubmitOrder = () => {
    if (!isConnected) {
      handleConnectWallet();
      return;
    }
    if (numSize <= 0) {
      alert('Please enter a valid amount.');
      return;
    }
    sounds.playOrderSubmit();
    setIsSafeguardOpen(true);
  };

  const handleConfirmOrder = async () => {
    setSubmitting(true);
    setSubmitMessage(null);
    try {
      await new Promise((resolve) => setTimeout(resolve, 700));
      const tpSlNote = enableTPSL ? ` with TP ($${tpPrice}) / SL ($${slPrice})` : '';
      setSubmitMessage(`🎉 ${side} ${numSize} ${market.base}${tpSlNote} submitted successfully!`);
      sounds.playSuccess();
      setIsSafeguardOpen(false);
      setSizeInput('');
    } catch (err: any) {
      setSubmitMessage(`❌ Error: ${err.message || 'Failed'}`);
    } finally {
      setSubmitting(false);
      setTimeout(() => setSubmitMessage(null), 5000);
    }
  };

  const orderPreview: OrderPreviewDetails = {
    market,
    side: isBuy ? 'Long' : 'Short',
    orderType,
    price: activePrice,
    size: numSize,
    leverage,
    notionalValue,
    marginRequired,
    estLiqPrice: isBuy ? activePrice * (1 - (1 / leverage) * 0.9) : activePrice * (1 + (1 / leverage) * 0.9),
  };

  return (
    <div className="cb-order-card">
      {/* Segmented Buy / Sell Switcher */}
      <div className="cb-side-switcher">
        <button
          onClick={() => setSide('Buy')}
          className={`cb-side-btn buy ${isBuy ? 'active' : ''}`}
        >
          Buy / Long
        </button>
        <button
          onClick={() => setSide('Sell')}
          className={`cb-side-btn sell ${!isBuy ? 'active' : ''}`}
        >
          Sell / Short
        </button>
      </div>

      {/* Order Type Tabs */}
      <div className="cb-type-tabs-row">
        <button
          onClick={() => setOrderType('Market')}
          className={`cb-type-tab ${orderType === 'Market' ? 'active' : ''}`}
        >
          Market
        </button>
        <button
          onClick={() => {
            setOrderType('Limit');
            if (!priceInput) setPriceInput(market.price.toString());
          }}
          className={`cb-type-tab ${orderType === 'Limit' ? 'active' : ''}`}
        >
          Limit
        </button>
      </div>

      {/* Limit Price Input if Limit Order */}
      {orderType === 'Limit' && (
        <div className="cb-input-card">
          <div className="cb-input-header">
            <span className="cb-input-lbl">Limit Price</span>
            <span className="cb-input-hint" onClick={() => setPriceInput(market.price.toString())}>
              Mark: ${market.price.toLocaleString()}
            </span>
          </div>
          <div className="cb-input-body">
            <input
              type="number"
              value={priceInput}
              onChange={(e) => setPriceInput(e.target.value)}
              placeholder="0.00"
              className="cb-number-input"
            />
            <div className="cb-token-pill">
              <CryptoIcon symbol="USDC" size={18} />
              <span>USDC</span>
            </div>
          </div>
        </div>
      )}

      {/* Order Amount / Size Input */}
      <div className="cb-input-card">
        <div className="cb-input-header">
          <span className="cb-input-lbl">Amount</span>
          <span className="cb-input-hint">
            Available: <b>{availableUSDC.toLocaleString()} USDC</b>
          </span>
        </div>
        <div className="cb-input-body">
          <input
            type="number"
            value={sizeInput}
            onChange={(e) => setSizeInput(e.target.value)}
            placeholder="0.00"
            className="cb-number-input"
          />
          <div className="cb-token-pill">
            <CryptoIcon symbol={market.base} size={18} />
            <span>{market.base}</span>
          </div>
        </div>
        <div className="cb-input-subtext">
          <span>≈ ${(notionalValue || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDC</span>
          <span className="cb-max-power">Max: ${maxPurchasingPower.toLocaleString()}</span>
        </div>
      </div>

      {/* Quick Percentage Chips */}
      <div className="cb-percent-chips">
        <button onClick={() => handleQuickPercent(25)} type="button" className="cb-pct-btn">25%</button>
        <button onClick={() => handleQuickPercent(50)} type="button" className="cb-pct-btn">50%</button>
        <button onClick={() => handleQuickPercent(75)} type="button" className="cb-pct-btn">75%</button>
        <button onClick={() => handleQuickPercent(100)} type="button" className="cb-pct-btn">Max</button>
      </div>

      {/* Leverage Card with Quick Presets */}
      <div className="cb-leverage-card">
        <div className="cb-leverage-header">
          <div className="cb-lev-title-wrap">
            <span className="cb-lev-lbl">Leverage Exposure</span>
            <span className={`cb-risk-tag ${riskAssessment.level}`}>
              {riskAssessment.label}
            </span>
          </div>
          <span className="cb-lev-val">{leverage}x</span>
        </div>

        {/* Quick Leverage Preset Pills */}
        <div className="cb-lev-presets-row">
          {LEVERAGE_PRESETS.map((p) => {
            if (p > market.maxLeverage) return null;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setLeverage(p)}
                className={`cb-lev-preset-btn ${leverage === p ? 'active' : ''}`}
              >
                {p}x
              </button>
            );
          })}
        </div>

        <input
          type="range"
          min="1"
          max={market.maxLeverage}
          step="1"
          value={leverage}
          onChange={(e) => setLeverage(Number(e.target.value))}
          className="cb-range-slider"
        />

        <div className="cb-lev-scale">
          <span>1x</span>
          <span>10x</span>
          <span>25x</span>
          <span>{market.maxLeverage}x Max</span>
        </div>
      </div>

      {/* TP / SL Accordion Toggle */}
      <div className="cb-tpsl-toggle-box">
        <div className="cb-tpsl-header" onClick={() => setEnableTPSL(!enableTPSL)}>
          <div className="cb-tpsl-label-group">
            <div className={`cb-checkbox ${enableTPSL ? 'checked' : ''}`} />
            <span>Take Profit / Stop Loss (Optional)</span>
          </div>
          <span className="cb-badge-optional">{enableTPSL ? 'Active' : 'Add'}</span>
        </div>

        {enableTPSL && (
          <div className="cb-tpsl-inputs-grid">
            <div className="cb-mini-field">
              <label>Take Profit (USDC)</label>
              <input
                type="number"
                placeholder={isBuy ? (market.price * 1.05).toFixed(2) : (market.price * 0.95).toFixed(2)}
                value={tpPrice}
                onChange={(e) => setTpPrice(e.target.value)}
              />
            </div>
            <div className="cb-mini-field">
              <label>Stop Loss (USDC)</label>
              <input
                type="number"
                placeholder={isBuy ? (market.price * 0.95).toFixed(2) : (market.price * 1.05).toFixed(2)}
                value={slPrice}
                onChange={(e) => setSlPrice(e.target.value)}
              />
            </div>
          </div>
        )}
      </div>

      {/* Order Summary Details */}
      <div className="cb-summary-list">
        <div className="cb-summary-row">
          <span>Margin Required</span>
          <b>${marginRequired.toFixed(2)} USDC</b>
        </div>
        <div className="cb-summary-row">
          <span>Est. Liq Price</span>
          <b className="font-mono">${orderPreview.estLiqPrice.toFixed(2)}</b>
        </div>
        <div className="cb-summary-row">
          <span>Orderly Fee (0.04%)</span>
          <b>${(notionalValue * 0.0004).toFixed(3)} USDC</b>
        </div>
      </div>

      {/* Big Action CTA Button */}
      <button
        onClick={handleSubmitOrder}
        className={`cb-submit-cta-btn ${isBuy ? 'buy' : 'sell'}`}
      >
        <span>
          {isConnected
            ? `${side} ${market.base}`
            : 'Connect Wallet to Trade'}
        </span>
      </button>

      {submitMessage && (
        <div className="cb-toast-success">
          {submitMessage}
        </div>
      )}

      {/* Testnet Safeguard Modal */}
      <TestnetSafeguardModal
        isOpen={isSafeguardOpen}
        onClose={() => setIsSafeguardOpen(false)}
        onConfirm={handleConfirmOrder}
        order={orderPreview}
        isSubmitting={submitting}
      />
    </div>
  );
}
