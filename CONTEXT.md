# Verichain Testnet DEX

Verichain is an English-only, self-custodial perpetual DEX interface on Orderly Testnet. The visual system uses Coinbase Blue (`#0052ff`), deep slate surfaces, high-contrast typography, green gains and red losses. It is not a custodial exchange, broker backend, or mainnet product.

## Product language

**Trader**
A person who connects an EVM wallet and trades through Verichain. Avoid customer, tenant, or email account.

**Trading Wallet**
An injected EVM or WalletConnect wallet controlled by the Trader and connected to Arbitrum Sepolia.

**Trading Client**
The browser application. It talks directly to Orderly and supported on-chain contracts. Verichain does not proxy or persist trades.

**Testnet Safeguard**
Persistent messaging and confirmation gates that identify the testnet and prevent real-funds assumptions.

**Perpetual Market**
An Orderly perpetual market quoted and margined in USDC.

**Four-column Terminal**
The canonical desktop trade surface: Market Directory, Chart, Order Book/Trades, and Order Entry. A Portfolio dock sits below. Tablet and mobile turn these surfaces into task tabs and cards.

**Market Directory**
The live Orderly catalog for Crypto, RWA and new listings, including funding, search, favorites and sorting. No hard-coded runtime catalog is allowed.

**Portfolio**
The wallet-gated account surface for positions, orders, assets, histories, fees, API keys and settings. Empty states must stay empty; synthetic balances or records are forbidden.

**Builder Leaderboard**
Broker-scoped Orderly rankings for the configured Verichain broker ID, aggregated by wallet address.

**Referral Program**
Orderly referral eligibility, custom codes, automatic query-parameter capture and binding (`?ref=CODE`), configurable rebate splits (referrer/referee percentage slider), and commission analytics under the configured broker policy. A dedicated `/referrals` surface provides link generation, 1-click copy, QR code, Share to X, and daily activity tracking.

**Trading Rewards**
Orderly epoch estimates, history and claim availability. Verichain never invents reward eligibility.

**Swap & Fund**
An Arbitrum Sepolia-only live Deposit Zap/Odos path from wallet assets to Orderly USDC collateral. If a live quote is unavailable, the swap action is disabled and direct USDC funding/faucet paths remain available.

**1-Click Trading Activation**
The contextual Trader onboarding state in the Order Entry panel: progressing smoothly from wallet connection (`Connect Wallet`) to EIP-712 Orderly key derivation (`Enable Trading`) to live order execution (`Buy / Long` or `Sell / Short`) directly from the primary CTA.

**Inline Testnet Faucet**
A single-click Arbitrum Sepolia testnet USDC funding gateway integrated directly on the Four-column Terminal and Order Entry card when free collateral is zero, provisioning test funds without navigation away from the chart.

**Order Execution Constraints**
Dynamic validation gates enforcing Orderly CLOB requirements (`min_notional` ≥ $10 USDC, `base_tick`, `base_min`, and `price_range`) to guarantee real matching and prevent client-side order rejection.

**Fast Execution Mode**
An opt-in setting allowing experienced Traders to bypass the Testnet Safeguard confirmation modal and submit orders directly to the Orderly CLOB in a single click, persisted in browser localStorage.

## Data and security boundaries

- Runtime market, account, leaderboard, referral, reward and transaction data comes from Orderly or the supported chain.
- Wallet signatures and API-key secrets are never logged or persisted. A newly generated API secret is displayed once and cleared from component state.
- Browser storage may contain only UI preferences, favorites and non-secret transaction-resume metadata.
- Production requires a registered broker ID and Reown project ID. Preview may render a configuration-required state.
- The only supported network is Arbitrum Sepolia (`421614`).
