# Verichain — Engineering & Product Handover

> Snapshot date: 2026-09-28 (Asia/Bangkok)  
> Repository: `https://github.com/Nable-GB/DEX`  
> Local repository path at handover: `C:\Users\anant\OneDrive\เดสก์ท็อป\Verichain`  
> Product state: testnet-only, browser-direct, self-custodial perpetual DEX  
> Read this document together with `CONTEXT.md` and `docs/adr/`.

This is the operational handover for the next product owner, engineer, or coding agent. It records the state actually inspected on the snapshot date, not an aspirational roadmap. Values that can become stale are paired with commands that re-check them.

## 1. Read this first

### Executive summary

Verichain is an English-only perpetual futures trading interface built on Next.js 16, React 19, and Orderly Network SDK 3.1.6. It runs entirely in the browser. The browser connects to an EVM wallet, Orderly's REST/WebSocket services, and Arbitrum Sepolia. There is no Verichain application backend, trade proxy, user database, custodial wallet, or privileged signing service.

The local checkout contains the newest work and is materially ahead of GitHub. At the time of inspection:

- Local branch: `main` at `43862c9`.
- Remote branch: `origin/main` at `948e982`.
- Local `main` is **14 commits ahead** of `origin/main`.
- The checkout was clean before this handover file was added.
- GitHub had 0 open issues and 0 pull requests. The only four issues were old SaaS-storefront tickets and were closed.
- The linked Vercel project is named `verichain-dex`; the URL embedded in wallet metadata is `https://verichain-dex-neon.vercel.app`.
- The live URL returned HTTP 200 for `/`, `/markets`, and `/referrals`, but HTTP availability alone does not prove that the deployment contains the 14 local-only commits or that wallet/trading flows work.

The code compiles and its unit suite passes, but it is **not production-ready**. The immediate blockers are:

1. Preserve and publish the 14 local-only commits after confirming the intended release branch and deployment effect.
2. Fix the broken root navigation: `/` stays on a blank/error state instead of reaching `/trade/PERP_BTC_USDC` in Playwright on both desktop and mobile.
3. Complete and verify production configuration. The local Reown project ID is empty, so `dexConfig.isConfigured` is false.
4. Triage the dependency audit before any real-funds/mainnet discussion: `npm audit --omit=dev` reported 161 vulnerabilities, including 5 critical and 33 high, mostly in the transitive wallet/chain dependency graph.
5. Validate real Orderly trading constraints. The domain documentation claims dynamic `base_tick`, `base_min`, and `price_range` checks, while the visible order form explicitly validates only positive size and a $10 minimum notional before relying on the SDK/API.

### Non-negotiable product boundaries

These are deliberate architecture and safety constraints, not temporary limitations:

- Arbitrum Sepolia only: chain ID `421614` (`0x66eee`).
- Testnet funds only. No UI copy or workflow should imply mainnet or real-value settlement.
- The Trader controls the wallet and signs locally.
- Runtime markets, account data, orders, positions, rewards, referrals, and funding data must come from Orderly or the supported chain.
- Do not insert synthetic balances, positions, orders, candles, leaderboard rows, reward eligibility, or fallback market catalogs.
- Do not persist wallet signatures, Orderly signing secrets, or generated API-key secrets.
- The browser may persist only UI preferences, favorites, referral/resume metadata, and similarly non-secret state.
- A production deployment requires a registered broker ID and a Reown project ID.
- Keep the product terminology in `CONTEXT.md`: Trader, Trading Wallet, Trading Client, Testnet Safeguard, Four-column Terminal, and so on.

## 2. Sources of truth and document precedence

Use the following order when documents disagree:

1. Current code and pinned dependency behavior.
2. `CONTEXT.md` for product vocabulary, trust boundaries, and declared product behavior.
3. `docs/adr/0001-client-side-orderly-integration.md` and `docs/adr/0002-browser-direct-dex-surfaces.md` for accepted architecture decisions.
4. This handover for the inspected operational snapshot, risks, and transfer checklist.
5. `README.md` for a quick introduction only.
6. `docs/spec/saas-product-suite.md` is historical/stale. The SaaS Products and Pricing surfaces were removed in commit `dc7bfae`; do not treat this specification as the active product roadmap without an explicit product decision.

Before changing Next.js code, follow `AGENTS.md`: read the relevant guide under `node_modules/next/dist/docs/` because this repo uses Next.js 16 and its behavior differs from older versions.

Known documentation drift:

- `README.md` still describes older component/test counts and a simpler terminal structure.
- The README says the test suite has seven tests; the inspected suite has 27 unit/integration tests across five test files.
- `docs/spec/saas-product-suite.md` describes routes and commercial features that no longer exist.
- `app/globals.css` still contains styles named for SaaS/live mockup surfaces even though those components were removed.
- `CONTEXT.md` says the client dynamically enforces `base_tick`, `base_min`, and `price_range`; this is not evident in the order-entry implementation and must be re-verified.

## 3. Product scope at handover

### Implemented surfaces

| Route | Surface | Data/access | Important behavior |
|---|---|---|---|
| `/` | Intended entry redirect | Public | Intended to redirect to `/trade/PERP_BTC_USDC`; currently fails in browser E2E. |
| `/trade/[symbol]` | Four-column terminal | Public market data; wallet-gated account/trading | Live market selector, chart, order book/trades, order entry, portfolio dock, mobile task tabs. |
| `/markets` | Market catalog | Public Orderly data | Search, sort, funding tab, deep links to trade routes. |
| `/leaderboard` | Broker leaderboard | Public but broker-scoped | Disabled behind a configuration-required state when broker/Reown configuration is incomplete. |
| `/referrals` | Referral dashboard | Signed-in Orderly account | Code generation, split slider, copy link/code, Share to X, external QR image, 30-day activity. |
| `/portfolio` | Account management | Signed-in Orderly account | Overview, positions, orders, histories, fee tier, API keys, local preferences. |
| `/rewards` | Referral and trading rewards | Signed-in Orderly account | Referral summary/code claim and Orderly reward status/history. |
| `/swap` | Swap and funding | Signed-in Orderly account and wallet | USDT/USDC to Orderly USDC collateral path, direct deposit/withdraw, testnet faucet. |

Deep-link query state:

- `/markets?tab=markets|funding`
- `/rewards?tab=referrals|trading`
- `/portfolio?section=overview|positions|orders|assets|fee-tier|api-keys|settings`
- `/trade/PERP_BTC_USDC?ref=CODE` captures a referral code for later binding.

### Explicitly out of scope

- Mainnet and real funds.
- Custody, brokerage, user accounts/passwords, and a Verichain trade API.
- A server-side database or persistence layer.
- A Verichain signing or transaction relay service.
- Synthetic data used to make disconnected or failed integrations look populated.
- The former B2B SaaS storefront, pricing pages, and onboarding modal.

## 4. Architecture

```text
Trader
  |
  v
Next.js browser application
  |-- injected wallet / WalletConnect ----> Arbitrum Sepolia RPC and contracts
  |-- Orderly SDK REST/WebSocket ----------> Orderly Testnet public + signed APIs
  |-- direct public kline request ----------> testnet-api.orderly.org
  |-- test USDC request --------------------> testnet-operator-evm.orderly.org
  |-- referral QR image --------------------> api.qrserver.com
  `-- links --------------------------------> Arbiscan and X

There is no Verichain backend between the browser and these services.
```

### Application composition

1. `app/layout.tsx` wraps the entire app in `OrderlyProviderWrapper`.
2. `components/orderly-provider.tsx` configures injected wallets, optional WalletConnect, the single Arbitrum Sepolia chain, and `OrderlyConfigProvider`.
3. `app/(dex)/layout.tsx` adds `DexShell` to every DEX route.
4. `components/dex-shell.tsx` owns the persistent testnet banner, configuration warning, desktop/mobile navigation, referral banner, wallet control, and footer.
5. `app/(dex)/trade/[symbol]/page.tsx` decodes the symbol and passes it to `TradingWorkspace`.
6. `TradingWorkspace` loads the live Orderly catalog, resolves the requested symbol, coordinates market navigation, and lays out the desktop and mobile terminal.

### Browser-direct data flow

- Market catalog: `useMarkets(MarketsType.ALL)`; normalized by `lib/dex/markets.ts`.
- Ticker/funding: `useTickerStream`, `useFundingRate`, and `useFundingRatesStore`.
- Candles: initial POST to `https://testnet-api.orderly.org/v1/public/query`, then Orderly WebSocket updates through `useWS`.
- Order book/trades: `useOrderbookStream` and `useMarketTradeStream`.
- Orders: `useOrderEntry(symbol)` with local form values, optional leverage update, then `submit()`.
- Positions/orders/account: Orderly hooks such as `usePositionStream`, `useOrderStream`, `usePortfolio`, and `useCollateral`.
- Funding: `useDeposit` and `useWithdraw`; no Verichain proxy.
- Leaderboard: `/v1/broker/leaderboard/daily` through the Orderly query hook, scoped to `broker_id`.
- Referral/rewards: Orderly hooks and mutations, including `/v1/referral/bind` and `/v1/referral/multi_level/claim_code`.

### Wallet and trading state progression

The main CTA in `OrderEntryPanel` behaves as a state machine:

```text
NotConnected
  -> Connect Wallet on chain 421614
Connected / NotSignedIn
  -> create Orderly account if needed
  -> create 30-day Orderly key
SignedIn, no collateral
  -> request test USDC
  -> approve/deposit USDC to Orderly vault
SignedIn, funded
  -> validate visible form rules
  -> confirmation modal, unless fast execution is enabled
  -> update leverage if changed
  -> submit order through Orderly SDK
```

The wallet chain-ID fix in the current HEAD explicitly passes `{ chainId: 421614 }` to connector connection calls and normalizes string/hex chain IDs before `account.setAddress`.

### Important constants

| Item | Value/source |
|---|---|
| Network | Orderly `testnet` |
| EVM chain | Arbitrum Sepolia, `421614`, hex `0x66eee` |
| RPC | `https://sepolia-rollup.arbitrum.io/rpc` |
| Test USDC contract | `0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d` |
| Test USDT contract used by Swap | `0xEf54C221Fc94517877F0F40eCd71E0A3866D66C2` |
| Faucet endpoint | `https://testnet-operator-evm.orderly.org/v1/faucet/usdc` |
| Public kline endpoint | `https://testnet-api.orderly.org/v1/public/query` |
| Default trade route | `/trade/PERP_BTC_USDC` |

These values are currently duplicated across components. Treat any network/token migration as a cross-cutting change and search the whole repository before editing.

## 5. Repository map

### Product code

| Path | Responsibility |
|---|---|
| `app/` | App Router layouts, routes, global CSS, loading and error boundaries. |
| `components/dex-shell.tsx` | Global DEX shell and route navigation. |
| `components/trading-workspace.tsx` | Live market resolution and terminal coordination. |
| `components/orderly-provider.tsx` | Wallet and Orderly provider configuration. |
| `components/wallet-connect-button.tsx` | Connect, chain switch, enable trading, disconnect. |
| `components/order-entry-panel.tsx` | Main order form, onboarding CTA, faucet/deposit, leverage, TP/SL, submission. |
| `components/chart-panel.tsx` | Lightweight Charts rendering and indicators. |
| `components/orderbook-panel.tsx` | Live order book/trade stream and click-to-fill. |
| `components/markets-sidebar.tsx` | Search, category, sorting, favorites, collapse behavior. |
| `components/portfolio-panel.tsx` | Terminal positions/open orders dock. |
| `components/dex-pages/` | Full-page Markets, Portfolio, Leaderboard, Referrals, Rewards, Swap/Fund views. |
| `hooks/use-orderly-klines.ts` | Initial kline query and live WS subscription. |
| `lib/dex/` | Configuration, adapters, market/kline normalization, funding reducer, leaderboard request builder. |
| `lib/sound-effects.ts` | Browser Web Audio sound engine and its own mute preference. |
| `tests/` | Vitest/Testing Library unit and component integration coverage. |
| `e2e/routes.spec.ts` | Playwright route/deep-link/mobile-navigation smoke coverage. |

### Non-product and generated material

The repository mixes the DEX app with a large solution-portfolio/document-generation workspace:

- `docs/solution-portfolio/` contains HTML, Python builders, images, and generated product PDFs.
- `tmp/` contains tracked build inputs, screenshots, slide images, PDFs, and validation files.
- `output/` and `reports/` contain generated deliverables.
- `.agents/` contains tracked agent skills and contributes many repository files.

At inspection there were 331 tracked files. There were 112 tracked files under `output/`, `tmp/`, `docs/solution-portfolio/output/`, and `reports/`. Keep this material separate from DEX implementation work when reviewing diffs. Do not delete it as “build output” without confirming business ownership.

### Large maintenance hotspots

- `app/globals.css`: approximately 4,491 lines and includes likely-dead styles from the removed SaaS storefront.
- `components/order-entry-panel.tsx`: approximately 556 lines and owns several distinct responsibilities.
- `components/chart-panel.tsx`: approximately 366 lines.
- `components/dex-pages/referrals-page.tsx`: approximately 336 lines.
- `components/orderbook-panel.tsx`: approximately 289 lines.
- `components/markets-sidebar.tsx`: approximately 284 lines.

## 6. Configuration and secrets

### Required public environment variables

| Variable | Purpose | Current local status at handover |
|---|---|---|
| `NEXT_PUBLIC_ORDERLY_BROKER_ID` | Registered Orderly broker scope | Set to a non-placeholder value; value intentionally omitted here. |
| `NEXT_PUBLIC_ORDERLY_BROKER_NAME` | Display/provider metadata | Set; value intentionally omitted here. |
| `NEXT_PUBLIC_ORDERLY_NETWORK_ID` | Declared network setting | Set, but code currently forces `testnet` and does not use this value to switch networks. |
| `NEXT_PUBLIC_REOWN_PROJECT_ID` | WalletConnect/Reown initialization | **Empty locally.** |

`.env.local` exists and is ignored by Git. There is no `.env.example` at handover. Create a redacted example file as part of onboarding cleanup; never copy the real values into Git or this document.

`lib/dex/config.ts` marks configuration ready only when the broker ID is not `demo`/placeholder and Reown is non-empty. `next.config.ts` calls `validateProductionConfig` only when `VERCEL_ENV === 'production'`. Consequences:

- A local `npm run build` can pass with incomplete production configuration.
- A non-Vercel production host will not automatically trigger that guard unless it sets `VERCEL_ENV=production`.
- Confirm the actual Vercel environment variables in the Vercel project before promoting a deployment.

### Accounts/access that must be transferred outside Git

No credentials should be added to this file. The departing owner and receiving owner must explicitly transfer or rotate:

- GitHub organization/repository admin and branch-protection access.
- Vercel team and `verichain-dex` project access, including domains and environment variables.
- Orderly broker/admin ownership, broker ID registration, broker policy, referral/reward configuration, and support contacts.
- Reown project ownership and allowed domains.
- Domain registrar and DNS control, if a custom domain exists.
- Any test wallets used for acceptance testing. Transfer only testnet wallets; rotate anything reused elsewhere.
- Any analytics, error-monitoring, uptime-monitoring, or support accounts. None are configured in this repository.

### Browser persistence inventory

| Storage/key | Purpose | Risk/note |
|---|---|---|
| `localStorage.verichain_market_favorites` | Favorite markets | UI-only. |
| `localStorage.verichain_fast_execution` | Skip future order confirmation modal | Safety-sensitive; independent from Portfolio's confirmation setting. |
| `localStorage.verichain_ref_code` | Captured referral code | Not scoped to wallet. |
| `localStorage.verichain_bound_${code}` | Suppress repeated referral binding | Not scoped to wallet; wallet switching can produce incorrect local suppression. |
| `localStorage.verichain-sound` | Portfolio sound preference | Not connected to the sound engine's actual mute key. |
| `localStorage.verichain-confirm-orders` | Portfolio confirmation preference | The order form does not read this key. |
| `localStorage.verichain-slippage` | Portfolio default slippage preference | The Swap page currently initializes its own `0.5` state and does not consume this key. |
| `localStorage.verichain_sound_muted` | Actual sound-engine mute state | Uses a different naming scheme from the Portfolio setting. |
| `sessionStorage.verichain-funding-resume` | Non-secret swap/deposit resume metadata | Written on submission; no complete resume/reconciliation reader was identified. |

Generated Orderly API secrets live only in component state, are shown once, and can be downloaded as an unencrypted text file. Leaving the API-key section clears the in-memory secret. Preserve this one-time-display boundary.

## 7. Development setup

### Toolchain inspected

- Node.js: `v24.13.1` locally; `package.json` requires `>=22`.
- npm: `11.8.0`.
- Next.js installed: `16.3.1`.
- React/React DOM installed: `19.2.8`.
- TypeScript installed: `5.9.3`.
- Orderly packages: pinned to `3.1.6`.
- Playwright: `1.62.1`.
- Vitest: `2.1.9`.

### First checkout

```powershell
npm install --ignore-scripts
npm run dev
```

The application defaults to `http://localhost:3000`. The E2E suite starts a separate dev server at `http://127.0.0.1:3100`.

Before coding:

```powershell
git status --short
git branch -vv
git log --oneline --decorate -15
gh issue list --repo Nable-GB/DEX --state open
```

Read `AGENTS.md`, `CONTEXT.md`, and the relevant ADR. For Next.js behavior, then read the relevant guide in `node_modules/next/dist/docs/`.

### Standard verification

```powershell
npm test
npm run typecheck
npm run build
npm run test:e2e
```

`npm run build` is not a substitute for wallet/manual testnet verification. Browser automation mocks Orderly HTTP responses and does not sign a wallet transaction or place a real testnet order.

## 8. Verification snapshot

The following was run from local commit `43862c9` on 2026-09-28 before adding this file.

| Check | Result | Detail |
|---|---|---|
| `npm test` | Pass | 5 files, 27 tests passed. |
| `npm run typecheck` | Pass | `tsc --noEmit`, exit 0. |
| `npm run build` | Pass | Next.js production build generated 9 application routes. |
| `npm run test:e2e` cold run | Fail | 11 passed, 6 failed, 1 skipped. Slow first compilation caused several 5-second locator failures. |
| `npm run test:e2e` warm rerun | Fail | 15 passed, 2 failed, 1 skipped. Both persistent failures were the root redirect on desktop and mobile. |
| Live URL HTTP probe | Partial | `/`, `/markets`, and `/referrals` returned HTTP 200; functional wallet/trade verification was not performed. |
| `npm audit --omit=dev` | Fail | 161 vulnerabilities: 33 low, 90 moderate, 33 high, 5 critical. |

Observed non-fatal warnings:

- Vite reports that its CJS Node API build is deprecated.
- Several tests/build steps report `bigint: Failed to load bindings, pure JS will be used`.
- Node reports `punycode` deprecation from dependencies.
- Playwright reports `NO_COLOR` ignored because `FORCE_COLOR` is set.

### Test coverage that exists

- Configuration fallback and production validation.
- Numeric, market, leaderboard, and kline adapters.
- Funding reducer states.
- Wallet connect call includes chain ID `421614`.
- Trading workspace live/empty/invalid-market states.
- Order-entry progression: connect, enable, faucet, deposit, minimum notional, confirmation, submission, fast execution.
- Referral query capture, banner dismissal, and signed-in referral dashboard.
- Route rendering, deep-link tabs, and mobile navigation.

### Important coverage gaps

- No automated real-wallet signature, account creation, faucet, deposit, withdrawal, swap, or Orderly CLOB execution.
- No browser test for wrong-network recovery.
- No live WebSocket/order-book reliability test.
- No API-key creation/revocation test.
- No referral wallet-switching or multiple-wallet isolation test.
- No accessibility audit, visual regression suite, load test, or mobile-device hardware test.
- No CI workflow under `.github/workflows/`.
- No automated deployment smoke test or rollback test.

## 9. Known problems and technical debt

Severity here reflects takeover/release risk, not only code complexity.

### P0 — preserve the local-only work

`main` is 14 commits ahead of `origin/main`. The difference is large: 225 files changed, including current trading, routing, referrals, tests, documentation assets, and generated documents. The remote branch still points to `948e982`.

Do not reclone, reset, or switch this checkout destructively until the work is backed up. First confirm whether pushing `main` triggers production deployment. Then create a reviewed remote backup/release branch or push according to the repository's agreed branch policy.

Re-check:

```powershell
git branch -vv
git ls-remote origin refs/heads/main
git log --reverse --oneline origin/main..HEAD
```

The 14 local-only commits, oldest to newest, are:

```text
5223e53 UI range bar, command palette, risk meter, leverage presets, depth wall
7aa9772 terminal layout balancing
609552f portfolio tab/empty-state styling
7d08859 SaaS spec matrix/commercial terms (later product direction changed)
78097f0 chart indicators, audio effects, PnL sharing work
37ceae6 wallet/header layout fixes
8a2ba2f expanded market UI/catalog work
2976628 market side panel and favorites
65776c5 four-column balancing and order-book numeric fixes
dc7bfae removed SaaS Products/Pricing and refocused on DEX
4ec13f8 live trading lifecycle, faucet, fast execution, browser-direct routes
019ecda referral dashboard and auto-binding
e80ac57 order-entry/referral tests
43862c9 wallet connection chain-ID fix
```

### P0 — root route is broken in browser E2E

`app/page.tsx` calls `redirect('/trade/PERP_BTC_USDC')`. In two Playwright runs, both desktop and mobile remained at `http://127.0.0.1:3100/`; the page exposed an alert/blank state and never reached the intended URL within five seconds. A direct HTTP request returned 200 with a serialized `NEXT_REDIRECT` record instead of an HTTP redirect.

Do not merely lengthen the timeout. Reproduce in a real browser, consult the Next.js 16 redirect documentation, and determine whether the root-level client provider boundary is preventing the redirect from completing. Completion criterion: `/` reliably reaches the canonical trade URL in dev and production, with both Playwright projects green.

### P0 — incomplete production configuration and deployment uncertainty

- Reown project ID is empty locally.
- `dexConfig.isConfigured` is therefore false, showing the Preview configuration warning and disabling/config-gating some broker behavior.
- Production validation depends specifically on `VERCEL_ENV === 'production'`.
- There is no checked-in environment template.
- The linked live URL is reachable, but the repository's latest 14 commits are not on `origin/main`; do not assume the live deployment contains them.

Completion criterion: receiving owner can identify the deployed Git SHA, verify Vercel production variables without exposing them, connect both an injected wallet and WalletConnect on allowed domains, and pass the manual testnet checklist below.

### P0 — dependency security audit

`npm audit --omit=dev` reported 161 production-tree findings: 5 critical, 33 high, 90 moderate, and 33 low. Findings include transitive `crypto-es`, `axios`, `bigint-buffer`, `elliptic`, `ws`, `toml`, `svelte`, and `uuid` paths. Much of the graph enters through wallet connectors, Orderly's multi-chain dependencies, and their Solana adapters.

Do not run `npm audit fix --force` blindly; that can break wallet and SDK compatibility. Inventory which vulnerable modules ship to the browser, which paths are reachable in this EVM-only product, and which require an Orderly or wallet-connector upgrade. Record accepted risk with versions and mitigations. Completion criterion: critical/high items are upgraded, removed, demonstrated unreachable with evidence, or explicitly accepted by the accountable owner.

### P1 — order constraints are not fully enforced in the visible client code

The order form checks a positive amount and `$10` minimum notional. It uses heuristic default sizes and precision based on the asset name. It does not visibly consume Orderly's per-market `base_tick`, `base_min`, or `price_range` in `OrderEntryPanel`, despite `CONTEXT.md` claiming those dynamic gates.

This can produce avoidable client-side rejections and makes the documentation overstate current enforcement. Either implement and test metadata-driven normalization/validation or correct the domain claim. The Orderly SDK remains the final authority.

### P1 — displayed financial estimates are simplified

- Liquidation price uses a local approximation based on leverage, not an Orderly risk-engine response.
- The displayed fee is hard-coded to `0.04%` and does not use the connected Trader's actual fee tier/rebate.
- Buying-power and margin display do not account for every Orderly risk rule.

Label these as estimates or replace them with SDK-derived values before treating the UI as financially authoritative.

### P1 — settings are fragmented or unwired

- Portfolio's `verichain-confirm-orders` preference does not control order confirmation; only `verichain_fast_execution` does.
- Portfolio's `verichain-sound` preference does not control `SoundEngine`, which reads `verichain_sound_muted`.
- Portfolio's `verichain-slippage` is not consumed by the Swap page.
- The Swap page exposes a slippage input but does not visibly pass that state into `useDeposit` or an Orderly quote request.

Consolidate settings behind one typed storage adapter and add behavior tests. Safety-affecting settings should be wallet-aware where appropriate.

### P1 — referral binding is not wallet-scoped locally

The captured code and “already bound” marker are stored by referral code, not by wallet address. A user who switches wallets in the same browser can inherit stale suppression state. Error handling also marks codes processed when an error message contains generic `already` or `exist` text.

Orderly remains the authority, so local storage should only prevent UI spam, never decide binding truth. Add wallet address to the local key or query authoritative referral state before suppressing a bind attempt.

The referrals page also says “Earn Real USDC” while the global product is testnet-only. Correct the copy unless the business intentionally means testnet-denominated USDC.

### P1 — funding flow needs end-to-end reconciliation

- The terminal quick-deposit path can call `approve()` and then immediately `deposit()` using the pre-refresh hook state.
- The dedicated funding page instead asks the Trader to submit again after approval.
- Swap writes resume metadata but no complete resume/reconciliation reader was identified.
- The funding reducer has quoting/quoted/complete states that the current Swap page does not fully drive.
- Direct funding's faucet button is disabled when full app configuration is incomplete, while the terminal faucet path is not gated the same way.

Unify the state machine and verify it against real Arbitrum Sepolia receipts and collateral updates.

### P1 — no CI or release gate

There is no `.github/workflows/` directory. Nothing in GitHub automatically enforces typecheck, unit tests, build, E2E, audit review, or deployed smoke tests. Add CI after stabilizing the root-route E2E and controlling cold-compile timeouts.

### P2 — repository and CSS hygiene

- The DEX app, agent skills, document generators, and large generated artifacts share one repository.
- `app/globals.css` is very large and retains obsolete SaaS styling.
- There are two market-sidebar components with overlapping names: `market-sidebar.tsx` and `markets-sidebar.tsx`; confirm usage before deleting either.
- `debug.log` contains old Chromium/GPU messages and is tracked.
- `npm ls --depth=0` reports two extraneous packages: `@emnapi/runtime` and `@img/sharp-wasm32`.

Treat cleanup as separate, reviewable work after the local commits are safely published.

## 10. Manual acceptance checklist

Run this with a dedicated test wallet and test funds only.

### Public and navigation

- `/` reaches `/trade/PERP_BTC_USDC` without a blank page or console error.
- Testnet banner and configuration state are correct on every route.
- Desktop and mobile navigation expose every active surface.
- An invalid market symbol shows “Market not found” and offers a live-market fallback.
- Market search, sorting, categories, favorites, command palette, and deep links work.
- Empty/error states remain honest when Orderly is blocked or unavailable.

### Wallet onboarding

- Injected wallet connection requests Arbitrum Sepolia.
- Wrong-network state offers and completes a chain switch.
- WalletConnect works using the transferred Reown project on the deployed domain.
- Enable Trading creates/recovers the Orderly account and local key without logging secrets.
- Disconnect clears the active account state and wallet connector state.

### Funding

- Faucet request reaches the expected testnet endpoint and test USDC arrives.
- Approval and deposit show distinct, accurate states.
- Orderly free collateral updates after deposit.
- Withdrawal reaches the intended address on chain 421614.
- USDT swap/deposit uses a live route and respects the displayed slippage.
- Reload/recovery behavior after a pending transaction is understandable and safe.

### Trading

- Live catalog and market metadata load; no hard-coded fallback catalog appears.
- Chart history and live updates agree with Orderly.
- Order book and recent trades update; clicking a price fills a limit order.
- Market and limit orders obey tick, minimum, price-range, notional, and leverage limits.
- TP/SL payloads are accepted and visible in Orderly/open orders.
- Default safeguard displays accurate testnet/order details.
- Fast execution is opt-in, persistent, and can be disabled through a visible setting.
- Positions, PnL, close-position, open orders, and cancel actions reconcile with Orderly.

### Portfolio, keys, rewards, referrals

- Portfolio sections and histories show only authoritative account data.
- Fee tier matches the Orderly account and any displayed order estimate.
- API-key secret is shown once, never logged/persisted, and revocation/IP restrictions work.
- Reward eligibility/history/claim state matches Orderly.
- Referral code claim, split, URL copy, QR, and Share to X work.
- Referral binding is correct after changing wallet accounts in the same browser.

### Failure behavior

- Reject each wallet/signature/transaction prompt and confirm the UI recovers.
- Simulate Orderly REST, WebSocket, RPC, and faucet failures independently.
- Refresh during approval, pending deposit, and pending order flows.
- Verify mobile behavior on a real device, not only a Pixel emulation profile.

## 11. Release and deployment runbook

There is no fully automated release runbook in the repo. Use this conservative sequence.

1. Confirm `git status` and preserve all local-only commits before changing branches.
2. Confirm the target branch and whether a push triggers a Vercel production deployment.
3. Review the full `origin/main..HEAD` diff, especially generated files and the removal of SaaS surfaces.
4. Verify Vercel production variables and the deployed Git SHA.
5. Run unit tests, typecheck, build, and stabilized E2E.
6. Run `npm audit --omit=dev`; compare findings with the accepted-risk record.
7. Deploy to a preview environment first.
8. Execute the manual checklist with a dedicated Arbitrum Sepolia wallet.
9. Promote only after wallet connect, enable trading, funding, one small market order, cancellation/close, and withdrawal are verified.
10. Record the deployed SHA, URL, configuration owner, time, and tester.

For rollback, prefer Vercel's immutable prior deployment or a normal `git revert` reviewed through the repository workflow. Do not use a destructive reset on this checkout, especially while local work is ahead of the remote.

## 12. Incident triage map

| Symptom | First checks | Likely ownership |
|---|---|---|
| App will not build in Vercel | Production env variables; `validateProductionConfig`; deployed SHA | Vercel/config owner |
| Wallet modal does not open | Reown ID, injected provider, allowed domain, console | Reown/wallet connector |
| Wallet connects but account is not signed in | chain ID, `setAddress`, account creation, Orderly key signature | Orderly account/wallet |
| Markets/chart empty | Orderly public API/WS, browser network, adapters dropping invalid data | Orderly/public data |
| Order rejected | symbol rules, tick/minimum/price range, leverage, free collateral, key expiry | Orderly trading/client validation |
| Faucet fails | broker ID, wallet address, chain ID, faucet rate limit/service | Orderly testnet operator |
| Deposit/withdraw pending | Arbiscan receipt, wallet chain, allowance, Orderly collateral indexing | Chain/Orderly funding |
| Leaderboard configuration state | `dexConfig.isConfigured`, broker ID, Reown ID | Configuration/Orderly broker |
| Referral not binding | stored referral code, wallet account, signed-in state, Orderly bind response | Referral client/Orderly policy |
| UI has stale preferences | inspect the storage-key inventory; wallet switching | Client state |

Never ask a Trader for a seed phrase, private key, wallet signature payload, or Orderly API secret. For support, collect only public wallet address, chain ID, transaction hash, order ID, timestamp/timezone, route, browser version, and redacted console/network evidence.

## 13. Product and engineering decisions still needed

The receiving owner should explicitly decide and record:

1. Is this repository's long-term product testnet-only, or is mainnet a future goal? Mainnet requires a new security and operational design review, not a flag flip.
2. Which branch is authoritative, and should local `main` be pushed directly or reviewed through a new branch/PR?
3. Does Vercel auto-deploy from `main`, and who can promote/rollback?
4. Who owns the Orderly broker and referral/reward policy?
5. Should WalletConnect remain supported? If yes, complete Reown ownership/configuration.
6. Should fast execution exist, and how does a Trader turn it off?
7. Which financial estimates are allowed to remain local approximations?
8. Should the old SaaS specification and dead CSS be archived or deleted?
9. Should generated portfolio/PDF assets move to a separate repository or artifact store?
10. What is the accepted security posture for the large transitive wallet dependency graph?

## 14. Recommended first week

### Day 1: custody and reproducibility

- Transfer GitHub, Vercel, Orderly, Reown, domain, and test-wallet ownership.
- Preserve the 14 local-only commits remotely without triggering an unreviewed production release.
- Record the currently deployed Git SHA and compare it with local/remote heads.
- Add a redacted `.env.example`.

### Day 2: restore a reliable release gate

- Fix `/` redirect behavior using the Next.js 16 documentation.
- Make E2E tolerant of first-route compilation without hiding functional failures.
- Add CI for install, unit tests, typecheck, build, and Playwright.

### Day 3: validate the money path

- Test wallet connect, key creation, faucet, approval, deposit, order, cancel/close, withdrawal.
- Implement or verify metadata-driven order constraints.
- Replace or clearly label simplified liquidation/fee calculations.

### Day 4: security

- Map critical/high audit findings to shipped bundles and reachable features.
- Coordinate compatible upgrades with Orderly/wallet vendors.
- Add security headers/CSP planning appropriate to wallet, RPC, WS, QR, and analytics endpoints.

### Day 5: consistency and ownership

- Unify local settings and referral wallet scoping.
- Reconcile funding state after reload.
- Update README/domain claims to match verified behavior.
- Archive stale SaaS documents/styles only after product-owner confirmation.

## 15. Quick commands for the next maintainer

```powershell
# Current local vs remote safety check
git status --short
git branch -vv
git ls-remote origin refs/heads/main
git log --reverse --oneline origin/main..HEAD

# GitHub work queue
gh issue list --repo Nable-GB/DEX --state all --limit 100
gh pr list --repo Nable-GB/DEX --state all --limit 50

# Quality gates
npm test
npm run typecheck
npm run build
npm run test:e2e
npm audit --omit=dev

# Find network/config/storage coupling before a migration
rg -n "421614|0x66eee|testnet-|NEXT_PUBLIC_|localStorage|sessionStorage" app components hooks lib
```

## 16. Definition of a successful handover

The handover is complete only when the receiving owner can independently:

- access and protect the source repository and all 14 local-only commits;
- identify the exact deployed SHA and roll it back safely;
- configure Vercel, Orderly broker settings, and Reown without receiving secrets in chat or Git;
- run the local quality gates and explain the remaining E2E failure;
- complete one full testnet lifecycle from wallet connection through withdrawal;
- explain the browser-direct trust boundary and data-persistence rules;
- locate the major code paths and known risks in this document;
- own the open decisions, security audit, and next release checklist.

Until those criteria are met, the project has been documented but not fully transferred.
