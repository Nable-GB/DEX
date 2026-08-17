'use client';

import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
}

export function VerichainLogo({ className = '', size = 28, showText = true }: LogoProps) {
  return (
    <div className={`verichain-brand-container ${className}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
      {/* 3D Infinity Chain Arrow Icon */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="verichain-logo-svg"
      >
        <defs>
          <linearGradient id="veriGradient1" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0284c7" />
            <stop offset="50%" stopColor="#00d2ff" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
          <linearGradient id="veriGradient2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id="arrowGradient" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00f5ff" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
          <filter id="cyanGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Lower Left Loop of Chain */}
        <path
          d="M32 76 C18 76 10 64 10 50 C10 36 20 28 32 28 C42 28 50 35 58 45 L48 55 C43 49 38 42 32 42 C26 42 22 46 22 50 C22 56 26 62 34 62 C40 62 46 56 52 48 L62 58 C52 70 42 76 32 76 Z"
          fill="url(#veriGradient2)"
        />

        {/* Upper Right Loop & Arrow Shaft */}
        <path
          d="M68 24 C82 24 90 36 90 50 C90 64 80 72 68 72 C58 72 50 65 42 55 L52 45 C57 51 62 58 68 58 C74 58 78 54 78 50 C78 44 74 38 66 38 C60 38 54 44 48 52 L38 42 C48 30 58 24 68 24 Z"
          fill="url(#veriGradient1)"
        />

        {/* 3D Intersecting Block Accents */}
        <path
          d="M26 34 L38 22 L52 36 L40 48 Z"
          fill="#00f0ff"
          opacity="0.9"
        />
        <path
          d="M48 54 L60 42 L74 56 L62 68 Z"
          fill="#0284c7"
          opacity="0.85"
        />

        {/* Upward Growth Arrow Head */}
        <path
          d="M70 12 L92 10 L90 32 L82 24 L64 42 L56 34 L74 16 Z"
          fill="url(#arrowGradient)"
          filter="url(#cyanGlow)"
        />
      </svg>

      {/* Typography */}
      {showText && (
        <span className="verichain-wordmark">
          <span className="word-veri">VERI</span>
          <span className="word-chain">CHAIN</span>
        </span>
      )}
    </div>
  );
}
