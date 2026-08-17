# Verichain Trading

Verichain is a self-custodial perpetual-futures trading interface built on Orderly Network. This context defines the trading language shared by the product and its users.

## Language

**Trader**:
A person who connects an EVM wallet and trades perpetual futures through Verichain.
_Avoid_: User, customer, account

**Wallet-only Identity**:
The product identity model in which a Trader's connected Trading Wallet identifies them; Verichain has no separate login or customer account.
_Avoid_: Email account, Verichain account

**Trading Client**:
The browser-based Verichain application that connects a Trading Wallet to Orderly; it does not proxy trades or persist Trader data.
_Avoid_: Custodial backend, trading API proxy

**Trading Workspace**:
The custom Verichain interface for viewing a Perpetual Market and creating or managing the Trader's orders and positions.
_Avoid_: Generic embedded terminal

**Trading Wallet**:
An EVM wallet controlled by the Trader and connected to Verichain on the Orderly testnet.
_Avoid_: Solana wallet, custodial wallet

**Demo Broker**:
Orderly's shared `demo` broker identity used by Verichain during testnet development; it is not Verichain's production broker identity.
_Avoid_: Verichain broker, production broker

**Testnet**:
The Orderly development environment accessed through Arbitrum Sepolia for Verichain v1.
_Avoid_: Mainnet, production

**Testnet Safeguard**:
Visible product messaging and confirmation gates that make Verichain's non-production, no-real-funds state clear before a Trader submits an order or withdrawal.
_Avoid_: Production trading assurance

**Perpetual Market**:
An Orderly perpetual-futures market quoted and margined in USDC, such as BTC/USDC.
_Avoid_: Spot pair, token pair

**Market View**:
The live visualization of a selected Perpetual Market, including its candlestick chart and order book.
_Avoid_: Static price display

**Leverage**:
The Trader-selected exposure multiplier for a Perpetual Market, bounded by the maximum that Orderly exposes for that market.
_Avoid_: Fixed Verichain leverage cap

**Market Order**:
An instruction to buy or sell a Perpetual Market at the best available executable price.
_Avoid_: Limit order

**Limit Order**:
An instruction to buy or sell a Perpetual Market only at its stated limit price or better; Verichain v1 keeps it active until canceled.
_Avoid_: Conditional order, stop order

**Verichain**:
The branded trading interface; it is not the exchange, custodian, or settlement network.
_Avoid_: Orderly Network, broker

**Desktop Terminal**:
The multi-panel Verichain trading workspace for wide screens.
_Avoid_: Mobile layout

**Mobile Trading Flow**:
The complete trading workflow presented as task-focused screens and tabs on narrow screens.
_Avoid_: Read-only mobile view
