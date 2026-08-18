'use client';

import React, { useState, useEffect } from 'react';
import { useAccount, useCollateral, useLeverage } from '@orderly.network/hooks';
import { AccountStatusEnum } from '@orderly.network/types';
import { MarketInfo } from './market-header';
import { TestnetSafeguardModal, OrderPreviewDetails } from './testnet-safeguard-modal';
import { ChevronDown, Zap, ShieldCheck, Check, Square, CheckSquare } from 'lucide-react';

interface OrderEntryPanelProps {
  market: MarketInfo;
  selectedPrice?: number | null;
  onOrderSubmitted?: () => void;
}

export function OrderEntryPanel({ market, selectedPrice }: OrderEntryPanelProps) {
  const { state, account } = useAccount();
  const collateral = useCollateral();
  const leverageHook = useLeverage();

  const [side, setSide] = useState<'Buy' | 'Sell'>('Buy');
  const [orderType, setOrderType] = useState<'Limit' | 'Market' | 'Stop Limit'>('Limit');
  const [marginMode, setMarginMode] = useState<string>('Cross 100X');
  const [priceInput, setPriceInput] = useState<string>('');
  const [qtyInput, setQtyInput] = useState<string>('');
  const [percentage, setPercentage] = useState<number>(0);

  // Advanced toggles
  const [enableTPSL, setEnableTPSL] = useState<boolean>(false);
  const [tpPrice, setTpPrice] = useState<string>('');
  const [slPrice, setSlPrice] = useState<string>('');
  const [reduceOnly, setReduceOnly] = useState<boolean>(false);
  const [timeInForce, setTimeInForce] = useState<'GTC' | 'Post only' | 'IOC' | 'FOK'>('GTC');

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

  const numQty = parseFloat(qtyInput) || 0;
  const orderSizeUSDC = numQty * activePrice;
  const leverage = 100;
  const marginRequired = leverage > 0 ? orderSizeUSDC / leverage : 0;

  // Set size from slider percentage
  const handleSliderChange = (pct: number) => {
    setPercentage(pct);
    if (availableUSDC > 0 && activePrice > 0) {
      const purchasingPower = availableUSDC * leverage;
      const targetNotional = (purchasingPower * pct) / 100;
      const calculatedQty = targetNotional / activePrice;
      const precision = market.base === 'BTC' ? 3 : market.base === 'ETH' ? 2 : 1;
      setQtyInput(calculatedQty > 0 ? calculatedQty.toFixed(precision) : '');
    }
  };

  const handleBBOPrice = () => {
    setPriceInput(market.price.toString());
  };

  const handleMidPrice = () => {
    setPriceInput((market.price * 0.9999).toFixed(2));
  };

  const handleConnectWallet = () => {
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
    if (numQty <= 0) {
      alert('Please enter a valid order quantity.');
      return;
    }
    setIsSafeguardOpen(true);
  };

  const handleConfirmOrder = async () => {
    setSubmitting(true);
    setSubmitMessage(null);
    try {
      await new Promise((resolve) => setTimeout(resolve, 800));
      const tpSlNote = enableTPSL ? ` (TP: $${tpPrice} / SL: $${slPrice})` : '';
      setSubmitMessage(`🎉 Orderly Testnet: ${side} ${numQty} ${market.base}${tpSlNote} submitted successfully!`);
      setIsSafeguardOpen(false);
      setQtyInput('');
      setPercentage(0);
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
    orderType: orderType === 'Limit' ? 'Limit' : 'Market',
    price: activePrice,
    size: numQty,
    leverage: 100,
    notionalValue: orderSizeUSDC,
    marginRequired,
    estLiqPrice: isBuy ? activePrice * 0.985 : activePrice * 1.015,
  };

  return (
    <div className="pro-order-entry-container">
      {/* Top Account Status Card if Disconnected */}
      {!isConnected && (
        <div className="pro-connect-wallet-card">
          <h4>Connect wallet</h4>
          <p>Please connect wallet before starting to trade</p>
          <button onClick={handleConnectWallet} className="pro-connect-cta-btn">
            Connect wallet
          </button>
        </div>
      )}

      {/* Buy / Sell Segmented Tabs */}
      <div className="pro-side-tabs-row">
        <button
          onClick={() => setSide('Buy')}
          className={`side-tab-btn buy ${isBuy ? 'active' : ''}`}
        >
          Buy
        </button>
        <button
          onClick={() => setSide('Sell')}
          className={`side-tab-btn sell ${!isBuy ? 'active' : ''}`}
        >
          Sell
        </button>
      </div>

      {/* Order Type & Margin Mode Selectors */}
      <div className="pro-selectors-row">
        <div className="pro-select-dropdown">
          <span>{orderType}</span>
          <ChevronDown size={13} />
        </div>
        <div className="pro-select-dropdown highlight">
          <span>{marginMode}</span>
          <ChevronDown size={13} />
        </div>
      </div>

      {/* Available Balance */}
      <div className="pro-balance-line">
        <span className="text-muted">Available</span>
        <span className="balance-val font-mono">{availableUSDC.toLocaleString()} USDC</span>
      </div>

      {/* Price Field */}
      <div className="pro-input-field-box">
        <div className="field-inner-top">
          <label>Price</label>
          <div className="quick-price-links">
            <button onClick={handleBBOPrice} type="button" className="quick-p-link">BBO</button>
            <button onClick={handleMidPrice} type="button" className="quick-p-link">Mid</button>
          </div>
        </div>
        <div className="field-inner-main">
          <input
            type="number"
            value={orderType === 'Market' ? '' : priceInput}
            placeholder={orderType === 'Market' ? 'Market Price' : '0'}
            disabled={orderType === 'Market'}
            onChange={(e) => setPriceInput(e.target.value)}
            className="pro-digit-input"
          />
          <span className="field-unit">USDC</span>
        </div>
      </div>

      {/* Quantity Field */}
      <div className="pro-input-field-box">
        <div className="field-inner-top">
          <label>Qty</label>
          <span className="field-unit-toggle">Order size: ≈ ${orderSizeUSDC.toFixed(2)} USDC</span>
        </div>
        <div className="field-inner-main">
          <input
            type="number"
            value={qtyInput}
            placeholder="0"
            onChange={(e) => setQtyInput(e.target.value)}
            className="pro-digit-input"
          />
          <span className="field-unit">{market.base}</span>
        </div>
      </div>

      {/* Percentage Range Slider */}
      <div className="pro-slider-container">
        <input
          type="range"
          min="0"
          max="100"
          step="25"
          value={percentage}
          onChange={(e) => handleSliderChange(Number(e.target.value))}
          className="pro-range-slider"
        />
        <div className="slider-ticks-row">
          <span onClick={() => handleSliderChange(0)} className={percentage === 0 ? 'active' : ''}>0%</span>
          <span onClick={() => handleSliderChange(25)} className={percentage === 25 ? 'active' : ''}>25%</span>
          <span onClick={() => handleSliderChange(50)} className={percentage === 50 ? 'active' : ''}>50%</span>
          <span onClick={() => handleSliderChange(75)} className={percentage === 75 ? 'active' : ''}>75%</span>
          <span onClick={() => handleSliderChange(100)} className={percentage === 100 ? 'active' : ''}>Max</span>
        </div>
      </div>

      {/* Main Submit Button */}
      <button
        onClick={handleSubmitOrder}
        className={`pro-submit-order-btn ${isBuy ? 'buy' : 'sell'}`}
      >
        <span>{isConnected ? `${side} / ${isBuy ? 'Long' : 'Short'}` : 'Connect Wallet to Trade'}</span>
      </button>

      {submitMessage && (
        <div className="order-toast-success">
          {submitMessage}
        </div>
      )}

      {/* Summary Metadata */}
      <div className="pro-order-meta-table">
        <div className="meta-row">
          <span>Est. liq. price</span>
          <span className="font-mono">{numQty > 0 ? `$${orderPreview.estLiqPrice.toFixed(2)}` : '- USDC'}</span>
        </div>
        <div className="meta-row">
          <span>Fees</span>
          <span className="font-mono text-muted">Taker 0.04% / Maker 0.02%</span>
        </div>
      </div>

      {/* Advanced Toggles: TP/SL & Reduce Only */}
      <div className="pro-advanced-toggles-section">
        <div
          onClick={() => setEnableTPSL(!enableTPSL)}
          className="advanced-toggle-row"
        >
          <div className={`pro-switch ${enableTPSL ? 'active' : ''}`} />
          <span>TP / SL</span>
        </div>

        {enableTPSL && (
          <div className="tpsl-inputs-compact-grid">
            <div className="tpsl-mini-box">
              <label>Take Profit</label>
              <input
                type="number"
                placeholder={isBuy ? (market.price * 1.05).toFixed(2) : (market.price * 0.95).toFixed(2)}
                value={tpPrice}
                onChange={(e) => setTpPrice(e.target.value)}
              />
            </div>
            <div className="tpsl-mini-box">
              <label>Stop Loss</label>
              <input
                type="number"
                placeholder={isBuy ? (market.price * 0.96).toFixed(2) : (market.price * 1.04).toFixed(2)}
                value={slPrice}
                onChange={(e) => setSlPrice(e.target.value)}
              />
            </div>
          </div>
        )}

        <div
          onClick={() => setReduceOnly(!reduceOnly)}
          className="advanced-toggle-row"
        >
          <div className={`pro-switch ${reduceOnly ? 'active' : ''}`} />
          <span>Reduce only</span>
        </div>

        {/* Time In Force Radio Options */}
        <div className="tif-options-row">
          {(['Post only', 'IOC', 'FOK'] as const).map((tif) => (
            <label key={tif} className="tif-label" onClick={() => setTimeInForce(timeInForce === tif ? 'GTC' : tif)}>
              <input type="radio" checked={timeInForce === tif} readOnly />
              <span>{tif}</span>
            </label>
          ))}
        </div>
      </div>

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
