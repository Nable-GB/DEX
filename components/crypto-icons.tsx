'use client';

import React from 'react';

interface CryptoIconProps {
  symbol: string;
  size?: number;
  className?: string;
}

export function CryptoIcon({ symbol, size = 24, className = '' }: CryptoIconProps) {
  const cleanSymbol = symbol.toUpperCase().replace('PERP_', '').replace('_USDC', '').replace('-PERP', '').replace('/USDC', '');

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

    case 'HBAR':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#222" />
          <path
            d="M11 8h2.5v5.5h5V8H21v16h-2.5v-5.5h-5V24H11V8zm2.5 7.5h5v2h-5v-2z"
            fill="#FFF"
          />
        </svg>
      );

    case 'ZEC':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#F4B728" />
          <path
            d="M15 7h2v3h4v3l-6 8h6v3h-2v2h-2v-2h-4v-3l6-8h-6V7h2V7z"
            fill="#FFF"
          />
        </svg>
      );

    case 'USDC':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" className={className} fill="none">
          <circle cx="16" cy="16" r="16" fill="#2775CA" />
          <path
            d="M16 6a10 10 0 100 20 10 10 0 000-20zm0 18a8 8 0 110-16 8 8 0 010 16zm1-13h-2v1.1c-1.3.3-2 1.1-2 2.1 0 1.3 1 1.8 2.5 2.1 1.2.3 1.5.6 1.5 1.1 0 .6-.5 1-1.5 1-.9 0-1.6-.4-1.9-.9l-1.3.8c.5.8 1.4 1.3 2.7 1.5V19h2v-1.1c1.3-.3 2.1-1.1 2.1-2.2 0-1.4-1.1-1.9-2.5-2.2-1.1-.3-1.5-.6-1.5-1 0-.5.5-.9 1.3-.9.8 0 1.4.3 1.7.7l1.3-.8c-.5-.7-1.3-1.2-2.4-1.4V11z"
            fill="#FFF"
          />
        </svg>
      );

    default:
      return (
        <div
          style={{
            width: size,
            height: size,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #0052ff, #7c3aed)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontWeight: 800,
            fontSize: Math.max(10, Math.floor(size * 0.45)),
          }}
          className={className}
        >
          {cleanSymbol.slice(0, 1)}
        </div>
      );
  }
}
