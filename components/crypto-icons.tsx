'use client';

import React from 'react';

interface CryptoIconProps {
  symbol: string;
  size?: number;
  className?: string;
}

export function CryptoIcon({ symbol, size = 24, className = '' }: CryptoIconProps) {
  const cleanSymbol = symbol.toUpperCase().replace('PERP_', '').replace('_USDC', '').replace('-PERP', '').replace('/USDC', '').trim();

  switch (cleanSymbol) {
    case 'BTC':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#F7931A" />
          <path
            d="M22.5 13.8c.3-2-1.2-3.1-3.3-3.8l.7-2.7-1.7-.4-.7 2.6c-.4-.1-.9-.2-1.4-.3l.7-2.7-1.6-.4-.7 2.7c-.4-.1-.7-.2-1.1-.2l-2.3-.6-.5 1.8s1.2.3 1.2.3c.7.2.8.7.8 1.1l-.8 3.2c.1 0 .1 0 .2 0l-.2 0-1.1 4.5c-.1.2-.3.6-.8.4 0 0-1.2-.3-1.2-.3l-.8 1.9 2.2.6c.4.1.8.2 1.2.3l-.7 2.8 1.6.4.7-2.7c.4.1.9.2 1.4.3l-.7 2.8 1.7.4.7-2.8c2.9.5 5 0 5.9-2.3.7-1.8 0-2.9-1.3-3.6 1-.2 1.7-.9 1.9-2.3zm-3.4 4.8c-.5 2.1-4 1-5.1.7l.9-3.7c1.1.3 4.7.8 4.2 3zm.5-4.9c-.5 1.9-3.4.9-4.3.7l.8-3.3c1 .2 4 .7 3.5 2.6z"
            fill="#FFF"
          />
        </svg>
      );

    case 'ETH':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#627EEA" />
          <path d="M16.498 4v8.87l7.497 3.35L16.498 4z" fill="#FFF" fillOpacity=".6" />
          <path d="M16.498 4L9 16.22l7.498-3.35V4z" fill="#FFF" />
          <path d="M16.498 21.968v6.027L24 17.616l-7.502 4.352z" fill="#FFF" fillOpacity=".6" />
          <path d="M16.498 27.995v-6.027L9 17.616l7.498 10.379z" fill="#FFF" />
          <path d="M16.498 20.573l7.497-4.353-7.497-3.348v7.701z" fill="#FFF" fillOpacity=".2" />
          <path d="M9 16.22l7.498 4.353v-7.701L9 16.22z" fill="#FFF" fillOpacity=".6" />
        </svg>
      );

    case 'SOL':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#000" />
          <defs>
            <linearGradient id="solG1" x1="23.5" y1="7.5" x2="8.5" y2="12.5" gradientUnits="userSpaceOnUse">
              <stop stopColor="#00FFA3" />
              <stop offset="1" stopColor="#DC1FFF" />
            </linearGradient>
            <linearGradient id="solG2" x1="23.5" y1="13.5" x2="8.5" y2="18.5" gradientUnits="userSpaceOnUse">
              <stop stopColor="#00FFA3" />
              <stop offset="1" stopColor="#DC1FFF" />
            </linearGradient>
            <linearGradient id="solG3" x1="23.5" y1="19.5" x2="8.5" y2="24.5" gradientUnits="userSpaceOnUse">
              <stop stopColor="#00FFA3" />
              <stop offset="1" stopColor="#DC1FFF" />
            </linearGradient>
          </defs>
          <path d="M8.5 11.7l2.8-2.8c.2-.2.5-.3.8-.3h11.4c.5 0 .7.6.4.9l-2.8 2.8c-.2.2-.5.3-.8.3H8.9c-.5 0-.7-.6-.4-.9z" fill="url(#solG1)" />
          <path d="M8.5 22.8l2.8-2.8c.2-.2.5-.3.8-.3h11.4c.5 0 .7.6.4.9l-2.8 2.8c-.2.2-.5.3-.8.3H8.9c-.5 0-.7-.6-.4-.9z" fill="url(#solG3)" />
          <path d="M23.5 14.7l-2.8 2.8c-.2.2-.5.3-.8.3H8.5c-.5 0-.7-.6-.4-.9l2.8-2.8c.2-.2.5-.3.8-.3h11.4c.5 0 .7.6.4.9z" fill="url(#solG2)" />
        </svg>
      );

    case 'SUI':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#4CA2FF" />
          <path
            d="M16 7c0 4.5-5 7.5-5 12 0 2.8 2.2 5 5 5s5-2.2 5-5c0-4.5-5-7.5-5-12z"
            fill="#FFF"
          />
        </svg>
      );

    case 'AVAX':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#E84142" />
          <path d="M19.4 8.5L24 16.5l-2.3 4H17l4.7-8z" fill="#FFF" />
          <path d="M13.2 8.5L6 21h4.6l2.6-4.5 4.6 8H26l-7.7-13.4-5.1-9.1z" fill="#FFF" />
        </svg>
      );

    case 'NEAR':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#000" />
          <path d="M11 23V9l10 14V9" stroke="#FFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'ARB':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#28A0F0" />
          <path d="M16 7l8 14H19l-3-6-3 6H8l8-14z" fill="#FFF" />
        </svg>
      );

    case 'OP':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#FF0420" />
          <text x="16" y="21" fill="#FFF" fontSize="13" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">OP</text>
        </svg>
      );

    case 'BNB':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#F3BA2F" />
          <path d="M16 8l3 3-5 5-3-3 5-5zm5 5l3 3-3 3-3-3 3-3zm-10 0l3 3-3 3-3-3 3-3zm5 5l3 3-5 5-3-3 5-5z" fill="#FFF" />
        </svg>
      );

    case 'APT':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#000" />
          <circle cx="16" cy="16" r="14" stroke="#FFF" strokeWidth="1.5" />
          <path d="M10 21h12M12 16h8M14 11h4" stroke="#22D3EE" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'SEI':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#9B1C1C" />
          <path d="M12 10c4 0 6 2 6 4s-4 4-8 5c6 0 9 2 9 5s-3 4-7 4" stroke="#FFF" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'TON':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#0088CC" />
          <path d="M16 8l9 6-9 10-9-10 9-6z" fill="#FFF" />
          <path d="M16 8v16" stroke="#0088CC" strokeWidth="1.5" />
        </svg>
      );

    case 'DOGE':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#C2A633" />
          <path
            d="M11 9h5.5c3.6 0 6.5 2.9 6.5 6.5s-2.9 6.5-6.5 6.5H11V9zm3 3v8h2.5c2 0 3.5-1.5 3.5-3.5 0-1.2-.6-2.3-1.6-2.9l-1.9-.1v-1.5h1.9c-.3-.2-.5-.3-.9-.4-.4-.1-.8-.1-1.5-.1H14v2h2v1.5h-2v2.5h-1V12h1z"
            fill="#FFF"
          />
        </svg>
      );

    case 'PEPE':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#43A047" />
          <circle cx="12" cy="13" r="3.5" fill="#FFF" />
          <circle cx="20" cy="13" r="3.5" fill="#FFF" />
          <circle cx="13" cy="13" r="1.5" fill="#000" />
          <circle cx="21" cy="13" r="1.5" fill="#000" />
          <path d="M9 20c2 3 12 3 14 0" stroke="#FFF" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'SHIB':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#FFA409" />
          <path d="M10 10l3 5 3-3 3 3 3-5-2 10-4 2-4-2z" fill="#FFF" />
        </svg>
      );

    case 'WIF':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#E67E22" />
          <text x="16" y="21" fill="#FFF" fontSize="11" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">WIF</text>
        </svg>
      );

    case 'BONK':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#F39C12" />
          <text x="16" y="21" fill="#FFF" fontSize="10" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">BONK</text>
        </svg>
      );

    case 'RENDER':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#E74C3C" />
          <circle cx="16" cy="16" r="6" stroke="#FFF" strokeWidth="3" />
          <circle cx="16" cy="16" r="2" fill="#FFF" />
        </svg>
      );

    case 'FET':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#1D2A44" />
          <circle cx="12" cy="12" r="2" fill="#00D2FF" />
          <circle cx="20" cy="12" r="2" fill="#00D2FF" />
          <circle cx="16" cy="20" r="2" fill="#00D2FF" />
          <path d="M12 12l8 0M12 12l4 8M20 12l-4 8" stroke="#00D2FF" strokeWidth="1.5" />
        </svg>
      );

    case 'TAO':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#111" />
          <text x="16" y="21" fill="#FFF" fontSize="10" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">TAO</text>
        </svg>
      );

    case 'LINK':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#375BD2" />
          <path
            d="M16 6.5l-8.2 4.7v9.5l8.2 4.8 8.2-4.8v-9.5L16 6.5zm5.7 12.9L16 22.6l-5.7-3.2v-6.6L16 9.6l5.7 3.2v6.6z"
            fill="#FFF"
          />
        </svg>
      );

    case 'UNI':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#FF007A" />
          <path d="M11 10c3-3 8-1 9 3 1 3-1 6-4 7l-2 4-2-4c-2-1-3-4-1-7z" fill="#FFF" />
        </svg>
      );

    case 'AAVE':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#2EBAC6" />
          <path d="M16 8l6 14h-3l-1.5-4h-3L13 22h-3l6-14zm0 6l-1 2.5h2L16 14z" fill="#FFF" />
        </svg>
      );

    case 'INJ':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#00B2FF" />
          <path d="M12 10l8 6-8 6V10z" fill="#FFF" />
        </svg>
      );

    case 'TIA':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#7B2BF9" />
          <circle cx="16" cy="16" r="7" stroke="#FFF" strokeWidth="2.5" />
          <circle cx="16" cy="16" r="2" fill="#FFF" />
        </svg>
      );

    case 'ENA':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#000" />
          <text x="16" y="21" fill="#FFF" fontSize="11" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">ENA</text>
        </svg>
      );

    case 'WLD':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#000" />
          <circle cx="16" cy="16" r="7" stroke="#FFF" strokeWidth="2" />
        </svg>
      );

    case 'HBAR':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#222" />
          <path
            d="M11 8v16m10-16v16M11 13h10M11 19h10"
            stroke="#FFF"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'ZEC':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#F4B728" />
          <path
            d="M16 6v3m0 14v3m-6-15h11l-9 10h10"
            stroke="#FFF"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    default:
      // High-tech fallback badge with initial letters
      return (
        <div
          className={`crypto-avatar-fallback ${className}`}
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #0052ff, #00d2ff)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: Math.max(9, Math.floor(size * 0.4)),
            fontWeight: 800,
            fontFamily: 'monospace',
            flexShrink: 0,
          }}
        >
          {cleanSymbol.slice(0, 3)}
        </div>
      );
  }
}
