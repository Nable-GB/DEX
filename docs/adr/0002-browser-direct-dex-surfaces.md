# ADR 0002: Browser-direct DEX surfaces

- Status: Accepted
- Date: 2026-08-27

## Context

Verichain now exposes Trade, Portfolio, Markets, Builder Leaderboard, Rewards, and Swap & Fund routes. These surfaces require public market data, wallet-scoped private data, signed trading actions and on-chain funding transactions.

## Decision

Every DEX surface remains browser-direct. Public requests go from the browser to Orderly public APIs. Private requests are signed with the Trader's local Orderly key. Deposits, withdrawals, swaps and approvals are submitted with the connected EVM wallet on Arbitrum Sepolia.

Verichain will not add a privileged backend, database, signing service, transaction proxy, synthetic data fallback, custom faucet contract, or admin credentials. Broker and reward policy remain external Orderly Admin responsibilities.

The browser may persist favorites, presentation preferences and non-secret resume metadata. Wallet signatures, Orderly key secrets and generated API-key secrets must not be persisted or logged.

## Consequences

- A disconnected or unregistered wallet sees explicit gates and empty states.
- Third-party outages remain visible as loading or error states instead of demo data.
- API keys can be created and revoked in-browser; their secret is shown once.
- Production deployment is blocked until the public broker and WalletConnect configuration is valid.
- Operational support must diagnose Orderly, wallet, RPC and chain state separately because Verichain has no transaction proxy.
