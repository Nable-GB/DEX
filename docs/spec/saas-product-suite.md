# Specification: Verichain B2B Web3 SaaS Product Suite & Sales Storefront

## Problem Statement

Crypto projects, web3 wallets, trading teams, and institutional partners want to launch customized perpetual/spot decentralized exchanges, embed trading into their dApps, or connect to deep shared orderbook liquidity, but building this infrastructure from scratch takes months of development and millions in liquidity capital. Verichain already has a battle-tested, high-performance Orderly Network integration, but currently lacks a dedicated B2B SaaS storefront, interactive product catalog, pricing/revenue-share calculator, and self-serve onboarding flow to market and sell these turnkey solutions.

## Solution

A comprehensive B2B Web3 SaaS showcase and storefront integrated directly into the Verichain platform. It includes:
1. **Interactive Product Catalog (`/products`)**: Live demos and interactive sandboxes for Turnkey White-Label DEX, Embeddable Trading Widgets (with copyable React/HTML code), and Institutional REST/WebSocket API Gateways.
2. **Pricing & Revenue-Share Matrix (`/pricing`)**: Transparent 3-tier subscription packages (Starter, Growth, Enterprise) with an Interactive ROI/Volume Simulator calculating tenant monthly fee revenue.
3. **Smart SaaS Onboarding Modal**: Seamless lead capture dialog with multi-product selection, contact collection, and 1-click testnet wallet sandbox API key issuance.
4. **Unified Top Navigation**: Seamless switching between the Trading Terminal (`/`), Product Catalog (`/products`), Pricing & Solutions (`/pricing`), and Demo request modals.

---

## User Stories

1. As a prospective SaaS Tenant, I want to view a catalog of all Verichain B2B products, so that I can understand which solution fits my project's technical and commercial needs.
2. As a Web3 Project Founder, I want an interactive White-Label DEX preview where I can test theme customization and branding, so that I can visualize what my branded exchange will look like.
3. As a Frontend Developer at a crypto wallet, I want to test the Embeddable Trading Widget playground and copy the React code snippet, so that I can integrate trading into my app in minutes.
4. As an Algorithmic Trader / Market Maker, I want to view live WebSocket/REST API endpoint documentation and latency metrics, so that I can evaluate Verichain's institutional connectivity.
5. As a Business Development Lead, I want an interactive ROI / Revenue Share Calculator where I can slide expected trading volume, so that I can calculate my projected monthly revenue share.
6. As a prospective client, I want a clear 3-tier pricing table (Starter, Growth, Enterprise) comparing features, fee rebate percentages, and SLA levels, so that I can pick the best plan for my scale.
7. As a SaaS Buyer, I want to click "Get Started" or "Book a Demo" to open an onboarding modal, so that I can submit my project details and request immediate onboarding.
8. As an Engineer evaluating Verichain, I want to connect my EVM wallet in the onboarding modal to instantly generate a Sandbox API Key, so that I can start building in the testnet immediately.
9. As a Trader on the main exchange, I want to easily navigate between trading and SaaS solutions via the top navigation bar, so that I can explore the platform's broader ecosystem.
10. As a Mobile User, I want the SaaS products and pricing pages to be fully responsive with intuitive touch controls, so that I can browse solutions on mobile devices.

---

## Implementation Decisions

### 1. Navigation & Routing Architecture
- Add top navigation items (`Trade`, `Products`, `Pricing`, `Solutions`, `Docs`) on the main header.
- Implement dedicated Next.js client-side views/routes for `/products` and `/pricing` with seamless transitions.
- Maintain persistent top Testnet Safeguard Banner across all pages.

### 2. Interactive Product Catalog Module
- **Turnkey White-Label DEX Showcase**: Interactive theme customizer allowing users to preview live color schemes (Obsidian Cyan, Emerald Green, Neon Purple) and custom brand titles.
- **Trading Widget Sandbox**: Embedded interactive mini-widget with a copyable code snippet tab (React & Vanilla JS).
- **Institutional API Gateway**: Live endpoint latency display, mock WebSocket live stream inspector, and rate-limit specifications.

### 3. Pricing Matrix & ROI Calculator Module
- **Tier 1 (Starter - $299/mo)**: Single White-Label DEX, Shared Liquidity, 80% Fee Rebate, Standard Support.
- **Tier 2 (Growth - $899/mo)**: Multi-Chain DEX + Embedded Widget + API Gateway, 85% Fee Rebate, Dedicated Account Manager.
- **Tier 3 (Enterprise - Custom)**: Dedicated Broker ID, Custom Liquidity Pools, 90% Fee Rebate, 24/7 SLA.
- **Volume Simulator**: Interactive slider ranging from $1M to $100M monthly volume calculating estimated tenant monthly income based on the 0.04% Orderly trading fee and selected rebate tier.

### 4. Smart Onboarding & Sandbox Key Modal
- Collects: Selected Product, Company Name, Contact Method (Telegram / Email / Discord).
- Sandbox Generator: If a wallet is connected, generates a cryptographically deterministic testnet sandbox API key (`veri_test_...`) for immediate testnet playground access.

---

## Testing Decisions

- Test user interactions on the `/products` page (tab switching between DEX, Widget, and API demos).
- Test ROI calculator logic (verifying correct mathematical output when sliding monthly volume).
- Test Onboarding Modal submission flow and Sandbox API Key generation.
- Ensure all tests verify visible user behaviors through React Testing Library and Vitest.

---

## Out of Scope

- Production credit card processing with Stripe (simulated in v1, fully integrated in Phase 2).
- Automated DNS propagation for custom tenant domains (managed via concierge in v1).
- Mainnet real-funds settlement (remains strictly Arbitrum Sepolia testnet).
