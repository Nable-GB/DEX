'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useAccount, useCollateral, useDeposit, useLeverage, useOrderEntry, useWalletConnector } from '@orderly.network/hooks';
import { AccountStatusEnum, OrderSide, OrderType } from '@orderly.network/types';
import { MarketInfo } from './market-header';
import { TestnetSafeguardModal, OrderPreviewDetails } from './testnet-safeguard-modal';
import { CryptoIcon } from './crypto-icons';
import { ChevronDown, Zap, ShieldCheck, Check, Sparkles, SlidersHorizontal, Info, AlertTriangle, Shield, Coins } from 'lucide-react';
import { sounds } from '@/lib/sound-effects';
import { dexConfig } from '@/lib/dex/config';

interface OrderEntryPanelProps {
  market: MarketInfo;
  selectedPrice?: number | null;
  onOrderSubmitted?: () => void;
}

const LEVERAGE_PRESETS = [5, 10, 20, 50, 100];
const ARBITRUM_SEPOLIA = 421614;
const USDC_ADDRESS = '0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d';

function getDefaultSizeForMarket(m: MarketInfo): string {
  if (m.price > 40000) return '0.001'; // BTC (~$60)
  if (m.price > 2000) return '0.02';   // ETH (~$50)
  if (m.price > 100) return '0.2';     // SOL (~$30)
  if (m.price > 10) return '2';        // AVAX/LINK (~$20-$40)
  if (m.price > 1) return '20';        // SUI/NEAR (~$30)
  if (m.price > 0.01) return '200';    // DOGE (~$30)
  return '10000';                      // PEPE/SHIB
}

export function OrderEntryPanel({ market, selectedPrice }: OrderEntryPanelProps) {
  const { state, account } = useAccount();
  const walletConnector = useWalletConnector();
  const collateral = useCollateral();
  const orderEntry = useOrderEntry(market.symbol);
  const leverageManager = useLeverage();
  const deposit = useDeposit({
    address: USDC_ADDRESS,
    decimals: 6,
    srcChainId: ARBITRUM_SEPOLIA,
    srcToken: 'USDC',
    dstToken: 'USDC',
  });

  const [side, setSide] = useState<'Buy' | 'Sell'>('Buy');
  const [orderType, setOrderType] = useState<'Market' | 'Limit'>('Market');
  const [priceInput, setPriceInput] = useState<string>('');
  const [sizeInput, setSizeInput] = useState<string>(() => getDefaultSizeForMarket(market));
  const [leverage, setLeverage] = useState<number>(10);

  // TP/SL State
  const [enableTPSL, setEnableTPSL] = useState<boolean>(false);
  const [tpPrice, setTpPrice] = useState<string>('');
  const [slPrice, setSlPrice] = useState<string>('');

  const [isSafeguardOpen, setIsSafeguardOpen] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [faucetLoading, setFaucetLoading] = useState<boolean>(false);
  const [depositLoading, setDepositLoading] = useState<boolean>(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);

  const isConnected = state.status > AccountStatusEnum.NotConnected && !!state.address;
  const isTradingEnabled = state.status >= AccountStatusEnum.SignedIn;
  const isBuy = side === 'Buy';

  // Available free collateral (USDC)
  const availableUSDC = collateral?.freeCollateral ?? 0;

  // Sync default size when market changes
  useEffect(() => {
    setSizeInput(getDefaultSizeForMarket(market));
  }, [market.symbol]);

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

  const handleConnectWallet = async () => {
    sounds.playClick();
    try {
      const [wallet] = await walletConnector.connect({ chainId: ARBITRUM_SEPOLIA });
      const address = wallet?.accounts[0]?.address;
      const chain = wallet?.chains[0] ?? walletConnector.connectedChain;
      if (wallet && address) {
        const chainIdNum = chain?.id ? (typeof chain.id === 'string' ? parseInt(chain.id, 16) || Number(chain.id) : chain.id) : ARBITRUM_SEPOLIA;
        await account.setAddress(address, {
          provider: wallet.provider,
          chain: {
            id: chainIdNum || ARBITRUM_SEPOLIA,
            namespace: 'evm' as any,
          },
          wallet: { name: wallet.label },
        });
      }
    } catch (error) {
      if (error && typeof error === 'object' && 'message' in error && (error.message === 'user reject' || (error as any).message?.includes('reject'))) {
        return;
      }
      setSubmitMessage(`Wallet connection failed: ${error instanceof Error ? error.message : 'Rejected'}`);
    }
  };

  const handleEnableTrading = async () => {
    setSubmitting(true);
    setSubmitMessage(null);
    sounds.playClick();
    try {
      if (state.status === AccountStatusEnum.NotSignedIn) {
        await account.createAccount();
      }
      await account.createOrderlyKey(30);
      sounds.playSuccess();
      setSubmitMessage('✅ Trading enabled successfully! You can now place orders.');
    } catch (err: any) {
      setSubmitMessage(`Trading signature failed: ${err.message || 'Rejected'}`);
    } finally {
      setSubmitting(false);
      setTimeout(() => setSubmitMessage(null), 6000);
    }
  };

  const handleRequestFaucet = async () => {
    if (!state.address) return;
    setFaucetLoading(true);
    setSubmitMessage(null);
    sounds.playClick();
    try {
      const response = await fetch('https://testnet-operator-evm.orderly.org/v1/faucet/usdc', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          user_address: state.address,
          broker_id: dexConfig.brokerId || 'demo',
          chain_id: String(ARBITRUM_SEPOLIA),
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Faucet request failed');
      }
      setSubmitMessage('💧 1,000 Test USDC requested to your wallet! Click "Deposit to Vault" to activate trading.');
      sounds.playSuccess();
    } catch (err: any) {
      setSubmitMessage(`Faucet error: ${err.message || 'Failed'}`);
    } finally {
      setFaucetLoading(false);
    }
  };

  const handleQuickDeposit = async () => {
    setDepositLoading(true);
    setSubmitMessage(null);
    sounds.playClick();
    try {
      const bal = deposit.balance || '1000';
      if (Number(deposit.allowance || 0) < Number(bal)) {
        await deposit.approve(bal);
        setSubmitMessage('USDC approved. Confirming deposit to Orderly Vault...');
      }
      await deposit.deposit();
      setSubmitMessage('✅ Collateral deposited to Vault! Ready to trade.');
      sounds.playSuccess();
    } catch (err: any) {
      setSubmitMessage(`Deposit error: ${err.message || 'Failed'}`);
    } finally {
      setDepositLoading(false);
    }
  };

  const handleConfirmOrder = async () => {
    setSubmitting(true);
    setSubmitMessage(null);
    try {
      if (leverage !== leverageManager.curLeverage) await leverageManager.update({ leverage });
      orderEntry.setValues({
        symbol: market.symbol,
        side: isBuy ? OrderSide.BUY : OrderSide.SELL,
        order_type: orderType === 'Market' ? OrderType.MARKET : OrderType.LIMIT,
        order_quantity: sizeInput,
        order_price: orderType === 'Limit' ? priceInput : undefined,
        tp_trigger_price: enableTPSL && tpPrice ? tpPrice : undefined,
        sl_trigger_price: enableTPSL && slPrice ? slPrice : undefined,
      });
      const result = await orderEntry.submit();
      const tpSlNote = enableTPSL ? ` with TP ($${tpPrice}) / SL ($${slPrice})` : '';
      setSubmitMessage(`Order ${String(result.data?.order_id ?? '')} submitted${tpSlNote}.`);
      sounds.playSuccess();
      setIsSafeguardOpen(false);
      setSizeInput(getDefaultSizeForMarket(market));
    } catch (err: any) {
      setSubmitMessage(`❌ Error: ${err.message || 'Failed'}`);
    } finally {
      setSubmitting(false);
      setTimeout(() => setSubmitMessage(null), 5000);
    }
  };

  const handleSubmitOrder = () => {
    if (!isConnected) {
      handleConnectWallet();
      return;
    }
    if (!isTradingEnabled) {
      handleEnableTrading();
      return;
    }
    if (numSize <= 0) {
      setSubmitMessage('⚠️ Please enter a valid order amount.');
      return;
    }
    if (notionalValue < 10) {
      setSubmitMessage('⚠️ Order value must be at least $10 USDC.');
      return;
    }

    // Check fast execution preference
    const isFastExec = typeof window !== 'undefined' && localStorage.getItem('verichain_fast_execution') === 'true';
    if (isFastExec) {
      handleConfirmOrder();
    } else {
      sounds.playOrderSubmit();
      setIsSafeguardOpen(true);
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

      {/* Min Notional Warning Pill */}
      {notionalValue < 10 && numSize > 0 && (
        <div className="cb-min-notional-pill">
          <span>⚠️ Min order is $10 USDC (Current: ${notionalValue.toFixed(2)})</span>
          <button
            type="button"
            onClick={() => {
              const minSize = 10.5 / activePrice;
              const precision = market.base === 'BTC' ? 4 : market.base === 'ETH' ? 3 : 1;
              setSizeInput(minSize.toFixed(precision));
            }}
            className="cb-min-fix-btn"
          >
            Fix to Min
          </button>
        </div>
      )}

      {/* Quick Percentage Chips */}
      <div className="cb-percent-chips">
        <button onClick={() => handleQuickPercent(25)} type="button" className="cb-pct-btn">25%</button>
        <button onClick={() => handleQuickPercent(50)} type="button" className="cb-pct-btn">50%</button>
        <button onClick={() => handleQuickPercent(75)} type="button" className="cb-pct-btn">75%</button>
        <button onClick={() => handleQuickPercent(100)} type="button" className="cb-pct-btn">Max</button>
      </div>

      {/* Inline 2-in-1 Testnet Faucet & Deposit Card (shows when collateral is 0) */}
      {isConnected && isTradingEnabled && availableUSDC === 0 && (
        <div className="cb-inline-faucet-box">
          <div className="cb-faucet-top-row">
            <div className="cb-faucet-badge">
              <Sparkles size={13} className="text-cyan" />
              <span>Testnet Collateral Needed</span>
            </div>
            <span className="cb-faucet-zero">$0.00 Free Margin</span>
          </div>
          <p className="cb-faucet-text">
            To trade real live contracts on Arbitrum Sepolia, you need test USDC deposited in the Orderly Vault.
          </p>
          <div className="cb-faucet-action-row">
            {Number(deposit.balance || 0) >= 10 ? (
              <button
                type="button"
                onClick={handleQuickDeposit}
                disabled={depositLoading}
                className="cb-quick-deposit-btn"
              >
                {depositLoading ? 'Depositing to Vault…' : `⚡ Deposit ${Number(deposit.balance).toLocaleString()} USDC to Vault`}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRequestFaucet}
                disabled={faucetLoading}
                className="cb-claim-faucet-btn"
              >
                {faucetLoading ? 'Requesting Test USDC…' : '💧 Claim 1,000 Test USDC'}
              </button>
            )}
          </div>
        </div>
      )}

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

      {/* Big Action Contextual CTA Button */}
      <button
        onClick={handleSubmitOrder}
        disabled={submitting || orderEntry.isMutating || faucetLoading || depositLoading}
        className={`cb-submit-cta-btn ${!isConnected ? 'connect-state' : !isTradingEnabled ? 'enable-state' : isBuy ? 'buy' : 'sell'}`}
      >
        <span>
          {submitting ? (
            'Processing Signature in Wallet…'
          ) : !isConnected ? (
            'Connect Wallet to Trade'
          ) : !isTradingEnabled ? (
            '⚡ Enable Trading (1-Click Sign)'
          ) : (
            `${side} ${market.base}`
          )}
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
