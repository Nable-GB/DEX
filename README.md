# Verichain Trading (Perpetual Futures DEX)

Verichain is a self-custodial perpetual futures trading interface built on **Orderly Network** (Arbitrum Sepolia Testnet). It delivers a high-performance, decentralized trading experience without storing private keys, managing user databases, or proxying trades.

---

## 🛠 Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router, React 19, TypeScript)
- **DEX Engine:** [Orderly Network SDK](https://orderly.network/) (`@orderly.network/hooks`, `@orderly.network/react-app`, `@orderly.network/types`)
- **Styling:** Vanilla CSS & TailwindCSS v4 Design System
- **Icons:** [lucide-react](https://lucide.dev/)
- **Testing:** [Vitest](https://vitest.dev/) + React Testing Library + jsdom

---

## ⚡ Quick Start

### 1. Prerequisites
- **Node.js:** `>= 22`
- **npm:** `>= 10`

### 2. Installation
Install dependencies (use `--ignore-scripts` to bypass non-essential platform post-install scripts):
```bash
npm install --ignore-scripts
```

### 3. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Run Unit Tests
```bash
npm test
```

### 5. Production Build
```bash
npm run build
```

---

## 🌐 Network & Environment

| Parameter | Configuration |
| :--- | :--- |
| **Network** | Arbitrum Sepolia Testnet |
| **Chain ID** | `421614` (`0x66EEE`) |
| **Broker ID** | `demo` |
| **Settlement Token** | Testnet USDC |
| **Architecture** | Client-side only (Non-custodial, wallet-driven) |

---

## 📁 Project Structure

```
├── app/
│   ├── layout.tsx                # Root layout with OrderlyProviderWrapper & metadata
│   ├── page.tsx                  # Client entry page (dynamic import with ssr: false)
│   └── globals.css               # Design tokens, dark theme styles & responsive breakpoints
├── components/
│   ├── orderly-provider.tsx      # Client context wrapper for OrderlyConfigProvider
│   ├── wallet-connect-button.tsx # EVM wallet connection, chain switcher & key signing
│   ├── market-header.tsx         # Live horizontal market ticker & 24h market stats
│   ├── chart-panel.tsx           # Interactive Candlestick chart (Canvas rendering)
│   ├── orderbook-panel.tsx       # Real-time Orderbook with depth visualization & click-to-fill
│   ├── order-entry-panel.tsx     # Order form (Long/Short, Market/Limit, Leverage, Margin)
│   ├── testnet-safeguard-modal.tsx # Confirmation modal before submitting testnet orders
│   ├── portfolio-panel.tsx       # Positions, Open Orders, History & Collateral overview
│   └── trading-workspace.tsx     # Main trading coordinator & mobile task tabs flow
├── docs/
│   └── adr/                      # Architectural Decision Records
├── tests/
│   ├── setup.ts                  # Test setup & Canvas getContext mocks
│   └── trading-workspace.test.tsx# Unit & integration test suite (7 tests)
├── CONTEXT.md                    # Domain language & product boundaries
├── package.json
└── tsconfig.json
```

---

## 🚀 Key Features Implemented

1. **Self-Custodial EVM Wallet Connection:** Direct EIP-1193 wallet integration with automated chain switching to Arbitrum Sepolia (`421614`) and Orderly session key registration.
2. **Real-Time Market Data:** Live mark price feeds, 24h change %, 24h high/low, volume, and funding rate countdowns.
3. **Interactive Candlestick Chart:** Multi-timeframe canvas rendering (`1m`, `5m`, `15m`, `1h`, `4h`, `1d`) with price tracking.
4. **Live Order Book:** Level 2 bids/asks with depth bars, spread calculation, and click-to-fill limit price.
5. **Order Execution & Leverage:** Market and Limit orders, margin calculation, liquidation price estimation, and leverage slider up to market max exposure.
6. **Testnet Safeguards:** Confirmation gates and warnings ensuring traders understand testnet parameters before submitting orders.
7. **Portfolio Management:** Live positions table with unrealized PnL/ROI, one-click close, open orders cancellation, and testnet faucet shortcut.
8. **Mobile Task-Focused UX:** Responsive tabs (Chart, Order Book, Trade, Positions) ensuring full mobile trading workflow.

---

## 📄 License & Notes
- Built for self-custodial perpetual trading on Orderly Network.
- Review [CONTEXT.md](file:///c:/Users/anant/OneDrive/%E0%B9%80%E0%B8%94%E0%B8%AA%E0%B8%81%E0%B9%8C%E0%B8%97%E0%B9%87%E0%B8%AD%E0%B8%9B/Verichain/CONTEXT.md) for domain terminology guidelines.
