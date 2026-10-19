# สรุปงานส่งมอบโครงการ Verichain

วันที่ส่งมอบ: 28 กันยายน 2026  
Repository: `https://github.com/Nable-GB/DEX`  
เอกสารรายละเอียดทางเทคนิค: `HANDOVER.md`

## 1. ภาพรวมงาน

Verichain เป็นหน้าเว็บซื้อขาย Perpetual Futures แบบ DEX เชื่อมต่อกับ Orderly Network Testnet โดยตรง รองรับเฉพาะเครือข่าย Arbitrum Sepolia ในปัจจุบัน ผู้ใช้งานเชื่อมต่อกระเป๋า EVM และลงนามธุรกรรมด้วยตัวเอง

ระบบนี้ไม่มี backend สำหรับรับคำสั่งซื้อขาย ไม่มีฐานข้อมูลผู้ใช้งาน และไม่เก็บ private key หรือ secret ของผู้ใช้ ข้อมูลตลาด พอร์ต คำสั่งซื้อขาย รางวัล และ Referral มาจาก Orderly โดยตรง

สถานะปัจจุบันคือระบบ Testnet ที่สามารถพัฒนาและทดสอบต่อได้ แต่ยังไม่พร้อมเปิดเป็น Production หรือรองรับเงินจริง

## 2. งานที่ดำเนินการเสร็จแล้ว

### ระบบซื้อขาย

- พัฒนา Trading Terminal สำหรับ Desktop และ Mobile
- แสดงข้อมูลตลาด ราคา Funding Rate กราฟ Order Book และรายการซื้อขายล่าสุด
- รองรับ Market Order และ Limit Order
- รองรับ Long/Short, Leverage และ Take Profit/Stop Loss
- คลิกราคาจาก Order Book เพื่อนำไปกรอก Limit Order ได้
- มี Order Confirmation สำหรับยืนยันก่อนส่งคำสั่ง
- มี Fast Execution สำหรับข้ามหน้าต่างยืนยันเมื่อผู้ใช้เลือกเปิดเอง

### Wallet และการเปิดใช้งาน Trading

- รองรับ Injected Wallet และโครงสร้าง WalletConnect/Reown
- บังคับใช้งานบน Arbitrum Sepolia หมายเลข Chain ID `421614`
- มีขั้นตอน Connect Wallet → Enable Trading → สร้าง Orderly Key → เริ่มซื้อขาย
- แก้ปัญหา Wallet Connector ได้รับ Chain ID เป็น `undefined` แล้ว
- รองรับการเปลี่ยน Network และ Disconnect Wallet

### การเติมเงิน Testnet

- มี Test USDC Faucet
- รองรับ Approve และ Deposit เข้า Orderly Vault
- รองรับ Withdraw USDC
- มีหน้า Swap & Fund สำหรับ USDT/USDC บน Arbitrum Sepolia
- มีปุ่ม Faucet และ Deposit ภายในหน้า Trading เมื่อ Collateral เป็นศูนย์

### หน้าและฟังก์ชันอื่น

- Markets: รายการตลาด ค้นหา เรียงลำดับ และดู Funding Rate
- Portfolio: ภาพรวม Positions, Orders, Assets, Fee Tier และประวัติรายการ
- API Keys: สร้าง แสดง secret ครั้งเดียว ตั้ง IP restriction และ revoke key
- Leaderboard: จัดอันดับตาม Broker ID
- Rewards: Referral rewards และ Trading rewards
- Referrals: สร้าง Referral Code ตั้งสัดส่วนผลตอบแทน คัดลอกลิงก์ สร้าง QR และ Share to X
- รองรับการรับ Referral Code ผ่าน `?ref=CODE` และผูกหลังผู้ใช้ Enable Trading
- มี Mobile Navigation และ Mobile Trading Tabs

### การทดสอบ

- Unit และ Component Tests ผ่าน 27/27 tests
- TypeScript Typecheck ผ่าน
- Production Build ผ่าน
- มี Playwright E2E สำหรับ Routes, Deep Links และ Mobile Navigation

## 3. สถานะ Source Code ที่ต้องจัดการก่อนเป็นอันดับแรก

Source Code ล่าสุดอยู่ในเครื่องนี้และยังไม่ขึ้น GitHub ทั้งหมด

- Local branch: `main`
- Local commit ล่าสุด: `43862c9`
- Remote `origin/main`: `948e982`
- Local ใหม่กว่า Remote อยู่ 14 commits

14 commits ดังกล่าวรวมงาน Trading, Wallet, Referral, Routes และ Tests ล่าสุด ดังนั้นห้ามลบโฟลเดอร์ ห้าม Reset และไม่ควร Clone ใหม่ทับจนกว่าจะสำรองงานขึ้น Remote เรียบร้อย

สิ่งที่พนักงานคนรับช่วงต้องทำ:

1. ตรวจสอบว่าการ Push เข้า `main` จะ Deploy Production อัตโนมัติหรือไม่
2. สำรอง 14 commits ไปยัง Remote Branch ที่ปลอดภัย
3. เปิด Pull Request หรือ Push ตาม Branch Policy ที่บริษัทกำหนด
4. ตรวจสอบ Diff ก่อน Merge เพราะมีทั้ง Source Code และไฟล์เอกสาร/PDF จำนวนมาก
5. จดบันทึก Commit SHA ที่นำขึ้น Vercel จริง

คำสั่งตรวจสอบ:

```powershell
git status --short
git branch -vv
git ls-remote origin refs/heads/main
git log --reverse --oneline origin/main..HEAD
```

## 4. งานค้างที่ต้องทำต่อ

### เร่งด่วนมาก — P0

#### 4.1 สำรอง Source Code ล่าสุด

ต้องนำ 14 local commits ขึ้น Remote อย่างปลอดภัยก่อนเริ่มแก้ไขงานอื่น

ถือว่าเสร็จเมื่อ:

- มี Remote Branch ที่เก็บ Commit `43862c9` หรือใหม่กว่า
- ผู้รับช่วงสามารถ Clone จาก Remote แล้วได้ Source Code ครบ
- ทราบชัดเจนว่า Branch ใดเป็นตัว Deploy

#### 4.2 แก้หน้า `/` ไม่ Redirect

ปัจจุบัน `app/page.tsx` ตั้งใจ Redirect ไป `/trade/PERP_BTC_USDC` แต่การทดสอบ Browser พบว่าหน้าค้างอยู่ที่ `/` ทั้ง Desktop และ Mobile

ถือว่าเสร็จเมื่อ:

- เปิด `/` แล้วไปหน้า Trade ได้ทุกครั้ง
- ไม่มีหน้าเปล่าหรือ Next.js Error
- Playwright Desktop และ Mobile ผ่าน
- ตรวจสอบบน Preview/Production URL แล้ว

#### 4.3 ตั้งค่า Production ให้ครบ

ตัวแปร Reown Project ID ใน `.env.local` ยังว่าง ทำให้ระบบแสดงสถานะ Preview Configuration และ WalletConnect ยังไม่พร้อมใช้งานครบ

ต้องตรวจสอบตัวแปรต่อไปนี้บน Vercel:

- `NEXT_PUBLIC_ORDERLY_BROKER_ID`
- `NEXT_PUBLIC_ORDERLY_BROKER_NAME`
- `NEXT_PUBLIC_ORDERLY_NETWORK_ID`
- `NEXT_PUBLIC_REOWN_PROJECT_ID`

ห้ามนำค่าจริงใส่ Git หรือส่งผ่านเอกสารนี้

ถือว่าเสร็จเมื่อ:

- Injected Wallet และ WalletConnect ใช้งานบน Domain จริงได้
- ระบบไม่แสดง Preview Configuration โดยไม่จำเป็น
- Leaderboard และ Broker-scoped features โหลดข้อมูลได้
- ผู้รับช่วงมีสิทธิ์เข้าถึง Vercel, Reown และ Orderly Admin

#### 4.4 ตรวจสอบ Security Dependencies

ผล `npm audit --omit=dev` พบ 161 vulnerabilities:

- Critical 5
- High 33
- Moderate 90
- Low 33

ส่วนใหญ่เป็น Transitive Dependencies จาก Wallet Connector, Orderly และ Multi-chain libraries

ห้ามใช้ `npm audit fix --force` โดยไม่ตรวจสอบ เพราะอาจทำให้ Wallet และ Orderly SDK พัง

ถือว่าเสร็จเมื่อ:

- Critical และ High ทุกตัวได้รับการอัปเดต ถอดออก พิสูจน์ว่าไม่ถูกใช้งาน หรือมีผู้รับผิดชอบยอมรับความเสี่ยง
- Wallet Connect, Enable Trading และการส่งคำสั่งยังทำงานหลังอัปเดต
- บันทึก Version และเหตุผลของรายการที่ยังแก้ไม่ได้

### สำคัญ — P1

#### 4.5 ตรวจสอบกฎการส่ง Order ให้ตรงกับ Orderly

หน้า Order Entry ตรวจสอบชัดเจนเพียงจำนวนมากกว่า 0 และมูลค่าขั้นต่ำ $10 แต่ยังไม่เห็นการตรวจ `base_tick`, `base_min` และ `price_range` จากข้อมูลแต่ละตลาด

งานที่ต้องทำ:

- ดึง Trading Rules จาก Market Metadata
- ปรับ Quantity และ Price ให้ตรง Tick Size
- ตรวจ Min Quantity, Min Notional และ Price Range ก่อน Submit
- เพิ่ม Tests สำหรับตลาดที่มี Decimal ต่างกัน

#### 4.6 แก้ค่าประมาณทางการเงิน

- Liquidation Price ปัจจุบันเป็นสูตรประมาณการใน Client
- Fee แสดงแบบคงที่ `0.04%`
- Buying Power และ Margin ยังไม่ครอบคลุม Orderly Risk Rules ทั้งหมด

ควรใช้ค่าจาก Orderly SDK หรือระบุใน UI ให้ชัดว่าเป็น Estimate

#### 4.7 รวมระบบ Settings ให้ใช้งานจริง

ปัจจุบันมี Local Storage Keys หลายชุดที่ไม่เชื่อมกัน:

- Order Confirmation setting ไม่ได้ควบคุมหน้า Order Entry
- Sound setting ใช้คนละ Key กับ Sound Engine
- Default Slippage ไม่ถูกนำไปใช้ในหน้า Swap
- Fast Execution เปิดได้ แต่ไม่มีวิธีปิดที่ชัดเจน

ควรสร้าง Settings Module กลางและเขียน Behavior Tests

#### 4.8 แก้ Referral ให้แยกตาม Wallet

Referral Code และสถานะ Bind ใน Local Storage ยังไม่ได้แยกตาม Wallet Address หากเปลี่ยน Wallet ใน Browser เดิมอาจเกิดสถานะผิด

ควรให้ข้อมูลจาก Orderly เป็นแหล่งอ้างอิงหลัก และใช้ Local Storage เพียงเพื่อควบคุมการแสดงผล

ข้อความ “Earn Real USDC” ในหน้า Referral ควรแก้ เพราะระบบนี้เป็น Testnet-only

#### 4.9 ปรับ Funding Flow

- Terminal และหน้า Funding จัดการ Approve/Deposit ไม่เหมือนกัน
- บางเส้นทาง Approve แล้วพยายาม Deposit ต่อทันที
- มีการบันทึก Transaction Resume Data แต่ยังไม่มีระบบ Resume ที่สมบูรณ์
- Slippage ในหน้า Swap ยังไม่เห็นว่าถูกส่งเข้า Quote

ควรทำ Funding State Machine กลางและทดสอบกับ Transaction จริงบน Testnet

#### 4.10 เพิ่ม CI/CD Quality Gate

Repository ยังไม่มี `.github/workflows/`

ควรเพิ่ม CI สำหรับ:

- Install Dependencies
- Unit Tests
- Typecheck
- Production Build
- Playwright E2E
- Dependency Audit Report

### ปรับปรุงภายหลัง — P2

- แยกหรือล้าง CSS เก่าจาก SaaS Storefront ที่ถูกยกเลิกแล้ว
- อัปเดต README ให้ตรงกับระบบล่าสุด
- Archive `docs/spec/saas-product-suite.md` หากไม่มีแผนนำกลับมาใช้
- พิจารณาแยกไฟล์ PDF, รูปภาพ และ Document Generators ออกจาก Repository ของ DEX
- ตรวจ `debug.log` และไฟล์ Generated ที่ถูก Track โดยไม่จำเป็น
- ตรวจสอง Component ที่ชื่อคล้ายกัน: `market-sidebar.tsx` และ `markets-sidebar.tsx`

## 5. สิทธิ์และบัญชีที่ต้องส่งมอบ

ผู้รับช่วงต้องได้รับสิทธิ์ต่อไปนี้จากผู้รับผิดชอบเดิมหรือผู้ดูแลบริษัท:

- GitHub Repository และ Organization
- Vercel Team และ Project `verichain-dex`
- Vercel Environment Variables และ Domain Settings
- Orderly Broker/Admin Account
- Broker ID และ Referral/Reward Policy
- Reown Project และ Allowed Domains
- Domain Registrar และ DNS
- Test Wallet สำหรับ Acceptance Test
- Monitoring, Analytics และ Support Accounts หากมี

ไม่ควรส่ง Seed Phrase, Private Key หรือ API Secret ผ่าน Git, Chat หรือเอกสารส่งมอบ

## 6. วิธีเปิดและทดสอบระบบ

### ติดตั้งและเปิดระบบ

```powershell
npm install --ignore-scripts
npm run dev
```

เปิด `http://localhost:3000`

### ชุดตรวจมาตรฐาน

```powershell
npm test
npm run typecheck
npm run build
npm run test:e2e
npm audit --omit=dev
```

ผลล่าสุด:

| รายการ | ผล |
|---|---|
| Unit/Component Tests | ผ่าน 27/27 |
| Typecheck | ผ่าน |
| Production Build | ผ่าน |
| E2E รอบล่าสุด | ผ่าน 15, ล้ม 2, ข้าม 1 |
| E2E ที่ยังล้ม | Root Redirect ทั้ง Desktop และ Mobile |
| Dependency Audit | พบ 161 รายการ |

## 7. ไฟล์สำคัญที่ควรรู้จัก

| ไฟล์/โฟลเดอร์ | หน้าที่ |
|---|---|
| `CONTEXT.md` | ขอบเขตผลิตภัณฑ์และคำศัพท์หลัก |
| `docs/adr/` | การตัดสินใจด้าน Architecture |
| `app/` | Routes, Layout และ Global CSS |
| `components/orderly-provider.tsx` | ตั้งค่า Orderly และ Wallet Providers |
| `components/dex-shell.tsx` | Navigation, Testnet Banner และ Wallet Header |
| `components/trading-workspace.tsx` | ควบคุมหน้า Trading Terminal |
| `components/order-entry-panel.tsx` | Connect, Enable, Faucet, Deposit และส่ง Order |
| `components/portfolio-panel.tsx` | Positions และ Open Orders ในหน้า Trade |
| `components/dex-pages/` | หน้า Markets, Portfolio, Rewards, Referral และ Swap |
| `lib/dex/config.ts` | Environment Configuration |
| `hooks/use-orderly-klines.ts` | Candles และ WebSocket Updates |
| `tests/` | Unit และ Component Tests |
| `e2e/routes.spec.ts` | Playwright Route Tests |
| `HANDOVER.md` | เอกสารทางเทคนิคฉบับเต็ม |

## 8. ขั้นตอนตรวจรับก่อน Deploy

ผู้รับช่วงควรทดสอบด้วย Test Wallet โดยทำตามลำดับนี้:

1. เปิด `/` และตรวจว่า Redirect ไปหน้า Trade
2. Connect Wallet บน Arbitrum Sepolia
3. ทดสอบ Wrong Network และ Switch Network
4. Enable Trading และลงนาม Orderly Key
5. ขอ Test USDC จาก Faucet
6. Approve และ Deposit เข้า Orderly Vault
7. ตรวจว่า Free Collateral อัปเดต
8. ส่ง Limit Order ขนาดเล็ก
9. ส่ง Market Order ขนาดเล็ก
10. Cancel Order หรือ Close Position
11. ตรวจ Portfolio และ History
12. ทดลอง Withdraw Test USDC
13. สร้างและ Revoke API Key
14. สร้าง Referral Code และทดสอบกับ Wallet อีกใบ
15. ตรวจ Desktop, Mobile และ WalletConnect
16. ทดสอบกรณีผู้ใช้กด Reject ทุกขั้นตอน

ห้ามใช้เงินจริงหรือ Mainnet ในการตรวจรับระบบปัจจุบัน

## 9. สิ่งที่ต้องทำในวันแรกของผู้รับช่วง

1. รับสิทธิ์ GitHub, Vercel, Orderly และ Reown ให้ครบ
2. สำรอง 14 Local Commits ขึ้น Remote Branch
3. ตรวจว่า Production กำลังรัน Commit ใด
4. ตรวจ Environment Variables บน Vercel
5. เปิดระบบในเครื่องและรัน Unit Test, Typecheck และ Build
6. Reproduce ปัญหา Root Redirect
7. ทดสอบ Connect Wallet และ Enable Trading บน Testnet
8. เปิด Issues สำหรับงาน P0 และ P1 ทุกข้อ
9. ห้าม Deploy Production จนกว่าจะทราบผลกระทบของ 14 commits และ Security Audit

## 10. เกณฑ์ว่าส่งมอบงานเสร็จสมบูรณ์

ถือว่าส่งมอบเสร็จเมื่อพนักงานคนรับช่วงสามารถ:

- Clone Source Code ล่าสุดจาก Remote ได้โดยไม่พึ่งเครื่องเดิม
- ระบุ Branch และ Commit ที่ Deploy อยู่ได้
- เข้าถึงและจัดการ Vercel, Orderly และ Reown ได้
- เปิดระบบและรัน Tests ได้ด้วยตัวเอง
- อธิบายได้ว่าระบบเชื่อม Browser, Wallet, Orderly และ Blockchain อย่างไร
- ทำ Testnet Flow ตั้งแต่ Connect Wallet ถึง Withdraw ได้ครบ
- Rollback Deployment ได้โดยไม่ใช้คำสั่งลบประวัติ Git
- เข้าใจรายการ P0/P1 และรับผิดชอบแผนแก้ไขต่อได้

หากยังทำข้อใดข้อหนึ่งไม่ได้ ให้ถือว่างานส่วนนั้นยังส่งมอบไม่สมบูรณ์
