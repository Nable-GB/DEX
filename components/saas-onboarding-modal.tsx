'use client';

import React, { useState } from 'react';
import { useAccount } from '@orderly.network/hooks';
import { AccountStatusEnum } from '@orderly.network/types';
import { X, Check, Copy, Key, Send, Sparkles, ShieldCheck, Building, Mail, MessageSquare, Globe } from 'lucide-react';
import { VerichainLogo } from './verichain-logo';

interface SaasOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialProduct?: string;
}

export function SaasOnboardingModal({ isOpen, onClose, initialProduct = 'whitelabel-dex' }: SaasOnboardingModalProps) {
  const { state } = useAccount();
  const [selectedProduct, setSelectedProduct] = useState<string>(initialProduct);
  const [companyName, setCompanyName] = useState<string>('');
  const [contactHandle, setContactHandle] = useState<string>('');
  const [contactType, setContactType] = useState<'telegram' | 'email' | 'discord'>('telegram');
  const [notes, setNotes] = useState<string>('');
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [generatedApiKey, setGeneratedApiKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<boolean>(false);

  if (!isOpen) return null;

  const isConnected = state.status > AccountStatusEnum.NotConnected && !!state.address;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactHandle.trim()) {
      alert('Please fill in your company name and contact information.');
      return;
    }

    // Generate a deterministic or random testnet sandbox API key
    const randomHex = Math.random().toString(16).substring(2, 10);
    const key = `veri_test_${selectedProduct.substring(0, 4)}_${randomHex}`;
    setGeneratedApiKey(key);
    setSubmitted(true);
  };

  const handleCopyKey = () => {
    if (generatedApiKey) {
      navigator.clipboard.writeText(generatedApiKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card saas-onboarding-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <Sparkles size={20} className="text-cyan" />
            <h3>{submitted ? 'Welcome to Verichain SaaS' : 'Get Started with Verichain B2B'}</h3>
          </div>
          <button onClick={onClose} className="modal-close-btn">
            <X size={18} />
          </button>
        </div>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="saas-onboarding-form">
            <p className="modal-subtitle">
              Deploy your own white-label DEX, embed trading widgets, or request custom liquidity infrastructure.
            </p>

            {/* Product Selection */}
            <div className="onboarding-product-selector">
              <label className="field-lbl">Interested Solution</label>
              <div className="product-pills-grid">
                <button
                  type="button"
                  onClick={() => setSelectedProduct('whitelabel-dex')}
                  className={`product-pill-btn ${selectedProduct === 'whitelabel-dex' ? 'active' : ''}`}
                >
                  <Building size={14} />
                  <span>White-Label DEX</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedProduct('trading-widget')}
                  className={`product-pill-btn ${selectedProduct === 'trading-widget' ? 'active' : ''}`}
                >
                  <Globe size={14} />
                  <span>Trading Widget</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedProduct('institutional-api')}
                  className={`product-pill-btn ${selectedProduct === 'institutional-api' ? 'active' : ''}`}
                >
                  <Key size={14} />
                  <span>API Gateway</span>
                </button>
              </div>
            </div>

            {/* Company / Project Name */}
            <div className="pancake-input-card">
              <label className="input-card-lbl">Company or Project Name *</label>
              <div className="input-card-main">
                <input
                  type="text"
                  placeholder="e.g. Acme Wallet / Apex DEX"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="pancake-num-input text-input"
                  required
                />
              </div>
            </div>

            {/* Contact Handle */}
            <div className="pancake-input-card">
              <div className="input-card-top">
                <label className="input-card-lbl">Contact Details *</label>
                <div className="contact-type-toggle">
                  <span
                    onClick={() => setContactType('telegram')}
                    className={`contact-chip ${contactType === 'telegram' ? 'active' : ''}`}
                  >
                    Telegram
                  </span>
                  <span
                    onClick={() => setContactType('email')}
                    className={`contact-chip ${contactType === 'email' ? 'active' : ''}`}
                  >
                    Email
                  </span>
                  <span
                    onClick={() => setContactType('discord')}
                    className={`contact-chip ${contactType === 'discord' ? 'active' : ''}`}
                  >
                    Discord
                  </span>
                </div>
              </div>
              <div className="input-card-main">
                <input
                  type="text"
                  placeholder={
                    contactType === 'telegram' ? '@yourtelegram' :
                    contactType === 'email' ? 'name@company.com' : 'username#0000'
                  }
                  value={contactHandle}
                  onChange={(e) => setContactHandle(e.target.value)}
                  className="pancake-num-input text-input"
                  required
                />
              </div>
            </div>

            {/* Optional Notes */}
            <div className="pancake-input-card">
              <label className="input-card-lbl">Estimated Monthly Trading Volume / Goals (Optional)</label>
              <div className="input-card-main">
                <input
                  type="text"
                  placeholder="e.g. $10M+ volume / 5,000 active users"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="pancake-num-input text-input"
                />
              </div>
            </div>

            {/* Connected Wallet Sandbox Integration */}
            <div className="wallet-sandbox-notice">
              <ShieldCheck size={16} className="text-cyan" />
              <span>
                {isConnected
                  ? `Connected Wallet: ${state.address?.slice(0, 6)}...${state.address?.slice(-4)} (Eligible for instant Sandbox API Key)`
                  : 'Connect wallet anytime to link Sandbox keys to your EVM address.'}
              </span>
            </div>

            <div className="modal-actions">
              <button type="button" onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn-primary btn-long">
                <Send size={15} />
                <span>Submit & Generate API Key</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="onboarding-success-view">
            <div className="success-icon-badge">
              <Check size={28} className="text-green" />
            </div>

            <h4>Onboarding Request Received!</h4>
            <p>
              Thank you, <b>{companyName}</b>. Our institutional sales and solutions team will reach out via{' '}
              <b>{contactType} ({contactHandle})</b> within 24 hours.
            </p>

            <div className="sandbox-key-box">
              <div className="key-box-head">
                <div className="key-title">
                  <Key size={14} className="text-cyan" />
                  <span>Testnet Sandbox API Key (Active)</span>
                </div>
                <span className="key-badge">Arbitrum Sepolia</span>
              </div>
              <div className="key-val-row">
                <code>{generatedApiKey}</code>
                <button onClick={handleCopyKey} className="copy-key-btn" title="Copy Key">
                  {copiedKey ? <Check size={14} className="text-green" /> : <Copy size={14} />}
                </button>
              </div>
              <small className="key-subtext">Use this key in your SDK / Widget headers to test order routing.</small>
            </div>

            <div className="modal-actions">
              <button onClick={onClose} className="btn-primary btn-long full-width">
                Done & Return to Catalog
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
