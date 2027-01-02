# Green Drive Tech: tasks for contributors

This file lets any account (teammate or Claude session) pick up work without asking again.
Read **Decisions** and **Rules** first, then take one task. One task = one branch = one pull request.

## What this is
One website with three parts. The landing page lets the visitor choose:
1. **Association site**: GREEN DRIVE TECH NETWORK ASSOCIATION
2. **Spare parts market**: multi-vendor marketplace
3. **Garage**: booking, plus a dashboard for staff

Garage brand: **Green Drive Tech Garage** ("BEV & HEV Specialists"). Focus: **BEV and HEV only**. E-motos are not included.
The repo starts as a copy of `gigo-garage` (React + TypeScript + Vite client, Node + Express + TypeScript + Mongoose server, MongoDB, Firebase auth, `shared/` types). The name "GiGo" must not appear anywhere in the final site.
Do not use the name "Auto Safe Garage" anywhere.

## Decisions (already made, do not reopen)
- All UI text is in **English**.
- Currency is **RWF** everywhere. Only parts ordered from China are priced in **USD ($)** (quote and deposit).
- Rwanda: phone code +250. Remove Burundi, BIF, Lumicash and +257.
- Payment methods: **MTN MoMo, Airtel Money, Bank of Kigali (BK)**. No automatic gateway yet: the customer pays the company number, enters the transaction reference, and the company confirms the payment manually.
- Marketplace money flow: the customer pays the **company**. The company pays each seller **after the customer confirms the order**. Order states: `Awaiting payment` → `Paid` → `Handed over` → `Customer confirmed` → `Paid out`.
- The site takes no share of seller sales. Each seller is owed the full price of their parts.
- Sellers register a MoMo or Airtel number to be paid on.
- Address: Kigali City, Rwanda. Public contact phone: +250 788 433 076 (the Chairperson).
- Leadership shown on the public site (names and roles only): Chairperson MBARUBUKEYE Saidi; Vice Chairperson NTEZIMANA Omer; Secretary AHISHAKIYE Salvator; Treasurer Moise; Advisors Claude Nsana Bakata, Niyonkuru Hadjati, Julien, Aime (social media).
- Hero: slider of **6 images**, auto-advance every **3 seconds**.
- Navbar: replaced in December 2026 by T12 (Home, About, Contact, Shop, Garage, Sign in on the right, hamburger on phones). The old three-button rule no longer applies.

## Rules
1. Never invent numbers, account details, hours, addresses or specifications. Use clearly marked placeholders and list them in the README.
2. No source file longer than **300 lines** (`node scripts/check-lines.mjs` must pass). Backend code is split into separate files.
3. TypeScript on the full stack. Roles (RBAC via Firebase): customer, seller, garage staff, owner.
4. Keep tests passing (`cd server && npm test`). Add tests for money logic (payout only after customer confirmation, RWF/USD).
5. Never commit secrets, tokens, `.env` files or personal phone numbers of members (only the public contact number above).
6. Never hotlink copyrighted images. Use placeholders until the owner provides real ones.
7. Update this file (tick the box, add notes) and the README when a task is done.
8. Do not push to `main` directly: use a branch and a pull request. The owner merges.

## Tasks

### T1. Rename and clean up (GiGo → Green Drive Tech)
- [x] Replace "GIGO Garage" in `client/src/siteInfo.ts`, `README.md`, lock files, SMS texts, package names, page title and upload folder. Site name "Green Drive Tech", garage "Green Drive Tech Garage". WhatsApp and contact number set to +250 788 433 076.
- [x] Remove "gigo", "burundi" and "+257" (default phone country code is now 250, with a test for Rwanda numbers in `server/src/services/phone.test.ts`).
- [ ] Left for later tasks on purpose: "BIF" belongs to T4 (RWF and USD), "Lumicash" belongs to T5 (payments). `siteInfo.ts` still holds the owner's personal email; replace it with an organisation email when one exists.
- Done when: a repo-wide case-insensitive search for `gigo` or `burundi` finds nothing. Verified: server tests 22/22 pass, server and client type-check, client build passes, line-limit check passes.

### T2. Landing page, hero slider and navbar
- [x] New landing page at `/` with three choice cards (Association `/association`, Spare parts market `/market`, Garage `/garage`). The old home page moved to `/market` (`MarketHome.tsx`).
- [x] Hero slider with 6 images (`client/public/hero/hero-1..6.jpg`, real photos; crops not checked on a device), 3 s auto-advance, dots (previous/next and pause buttons removed at the owner's request). It pauses on hover, on focus, when the tab is hidden, and under `prefers-reduced-motion`. Timing rules are in `components/hero/heroTiming.ts` with tests.
- [x] Navbar with Market, Garage and Sign in / Sign out (plus Cart). Phones (<768 px): buttons on the right, second row. Tablet and desktop: buttons on the left, next to the logo, in the header.
- Reading chosen: "left" means left side of the header, not a side menu. Tell me if you meant a side menu.
- Old links (About us, Contact us, Sell with us, Dashboard) are not deleted: they are in the footer. `/association` is a "coming soon" placeholder until T3.
- Done when: works at 360 px, 768 px and 1280 px widths, and is keyboard accessible. Verified: server tests 24/24, server and client type-check, client build, line-limit check, no "gigo"/"burundi"; browser check at 360/768/1280 px (slide moves 1 of 6 to 2 of 6 in 3 s, no sideways scroll).
- Note: without `VITE_FIREBASE_*` values in `client/.env` the whole site shows a blank page (`auth/invalid-api-key`, existing behaviour from `AdminGate` and `BecomeSeller` importing Firebase at start). Set them before running.
- Replace the placeholders by overwriting the six files in `client/public/hero/` (or edit `client/src/data/hero.ts`).

### T3. Association site
- [x] Association home (who we are, BEV and HEV focus), Activities (the 6 below), Leadership (one editable data file), Contact (Kigali City, +250 788 433 076), "Join the association" interest form.
- [x] Leave vision and mission as a marked placeholder.
- Activities: (1) advice to clients and to technicians who work on conversion cars about how HEV and BEV work; (2) training; (3) research, because these vehicles are new in the country; (4) protect buyers from cars tampered with (boosters, odometer rollback); (5) find cheap spare-parts markets and connect people who need parts with those who have them; (6) maintenance services.
- Built: `/association` (About), `/association/activities`, `/leadership`, `/contact`, `/join`. All text and the leaders list live in `client/src/data/association.ts` (names and roles only, no phone numbers; a test checks this).
- The Join form has no backend yet: it opens the visitor's email app (same as the Contact page) and sends to the address in `siteInfo.ts`, which is still the owner's personal email. Replace it with an organisation email, or ask for a real form with a stored list (new task).
- Vision and mission are marked placeholders. Short descriptions under each activity are my wording of the owner's one-line list (Training and Maintenance have the least detail); please review.
- Verified: server tests 27/27, client type-check, build, line-limit check; browser check at 360 and 1280 px, no sideways scroll.

### T4. Currency: RWF and USD
- [x] BIF replaced by RWF across client, server, shared types, seed data and SMS texts. Shop parts, delivery, seller earnings and payouts are RWF (whole francs). China part prices, China quotes and China deposits are USD (cents allowed).
- [x] Tests: `shared/money.test.ts`, `shared/pricing.test.ts`, `client/src/format.test.ts` (formatting and the RWF/USD split). Server tests 36/36; client and server type-check, build and line limit pass.
- How it works: the two currencies are never converted or added. `computeTotals` returns `dueNowRwf` (shop parts + delivery) and `dueNowUsd` (China deposit). A cart with both shows "93,000 RWF + $175.00". Orders store `subtotal`, `deliveryFee`, `total` in RWF and `chinaSubtotalUsd`, `depositUsd` in USD. Shop prices must be whole RWF (server rejects decimals); only China parts accept cents.
- Seed China parts now have sample USD prices (250, 90, 100).
- OPEN (needed for T5): how a customer pays a USD deposit when MoMo, Airtel and BK take RWF. Options: (a) fixed exchange rate set by the company, shown as an RWF amount to pay; (b) company quotes the RWF amount by phone at the time. Not decided, so nothing is converted yet.
- Existing orders and parts saved before this change (old `deposit` field, China prices in francs) are not migrated; the project has only sample data so far.
- Not checked in a browser: the cart and checkout need the server and a database running; the formatting is covered by tests.

### T5. Payments and checkout (MoMo, Airtel, BK)
- [x] Lumicash and generic bank replaced by MTN MoMo, Airtel Money and Bank of Kigali (BK) in shared types, order model, validation, checkout, dashboards, SMS, README, `.env.example` and `render.yaml`. Method ids: `mtn_momo`, `airtel_money`, `bk` (`shared/payments.ts`).
- [x] Numbers and account details come from config (`MOMO_NUMBER`, `MOMO_NAME`, `AIRTEL_NUMBER`, `AIRTEL_NAME`, `BK_ACCOUNT_NAME`, `BK_ACCOUNT_NUMBER`); bracketed placeholders show until they are set.
- [x] Checkout shows the amount to send and the number or account for each method; the customer enters the transaction reference (now required in the form); staff confirm in the Shop dashboard (existing "Confirm payment" button; a reference cannot be used for two orders).
- USD deposit (decision not given, so both ways are supported by one setting): if `USD_RWF_RATE` (RWF per 1 USD) is set, the deposit is converted and checkout shows one RWF amount to send; if it is empty, checkout shows the dollar amount and says the company confirms the RWF amount. The China-quote SMS adds "(about N RWF)" when a rate is set. Owner: choose a rate, or leave it empty.
- Verified: server tests 42/42 (new `payments.test.ts`), type-check, build, line limit; checkout page checked in a browser with mocked config and a mixed cart, both with and without a rate.
- Existing orders saved with `lumicash` or `bank` are not migrated (only sample data so far).

### T6. Order states and payouts
- [x] States per seller (`shared/orderState.ts`): Awaiting payment → Paid → Handed over → Customer confirmed → Paid out (plus Problem reported and Cancelled). One pure function (`splitState`) decides the state everywhere.
- [x] Seller marks Ready / Handed over (handover time is stored). The customer confirms with the order number and the phone used for the order (`POST /api/orders/track/:orderNo/confirm`; Track order page has "I received my order"). Staff can confirm for the customer ("Confirm receipt" in the Shop dashboard). Only a confirmed part becomes payable.
- [x] Owner Payouts: seller, pay-to (MoMo or Airtel number; falls back to the seller's phone), amount owed (net), orders, "Record payout" with a reference. A payout can only include confirmed, undisputed parts; pressing twice cannot pay twice.
- [x] Settings (environment, all off or safe by default): `AUTO_CONFIRM_DAYS` (0 = never; otherwise confirms N days after handover, checked hourly, also `POST /api/admin/orders/auto-confirm`), `DISPUTES_ENABLED` (false; when true the customer can report a problem, which blocks the payout until staff confirm), `SELLERS_SEE_CUSTOMER` (true; false hides customer contact from sellers).
- [x] Seller earnings split into: waiting (not handed over), awaiting confirmation, owed (confirmed), paid out.
- [x] Tests (`shared/orderState.test.ts`, `marketplace.test.ts`): state order, payout only after confirmation, dispute blocks payout, who can confirm, auto-confirm timing. Server tests 49/49; type-check, build and line limit pass.
- NOT TESTED: the MongoDB updates in `services/orderConfirm.ts` and `routes/sellersAdmin.ts` (they use array filters) because no database is available here. Run the flow once against a real or test database before going live: order → confirm payment → seller marks handed over → customer confirms → owner records payout.
- Not built yet: sellers register their MoMo/Airtel payout number (fields exist on the seller, form is T8); customer dashboard (T7).
- Open decisions kept configurable: auto-confirm days (off until the owner sets N), disputes (off). Customer cancels after payment: not handled.

### T7. Customer dashboard
- [x] `/account`: sign in or make an account (Firebase email and password, like sellers). The navbar "Sign in" now goes here; staff use "Staff dashboard" in the footer.
- [x] Tabs: **My orders** (four customer steps: Order received, Paid, Handed over, Received; pay an order and save the reference; "I received my order"; optional "There is a problem"), **China requests** (status, USD quote and deposit), **My cars** (Car ID and place in the waiting list), **Link an order**.
- [x] Guest checkout stays allowed (default decision). A signed-in customer's new orders, China requests and bookings are linked to the account automatically. Guest items can be linked later with the number and the phone used (`POST /api/me/claim`; an item already linked to another account cannot be taken).
- [x] Server: `routes/me.ts` (all filtered by the signed-in uid). Tests added to `shared/orderState.test.ts` (customer steps and what the customer can do). Server tests 51/51; type-check, build and line limit pass. Signed-out account page checked on a 390 px screen.
- NOT TESTED: the signed-in screens and the database queries (no Firebase project or MongoDB here). Try it once with a real account: order while signed in, check it appears, pay, confirm.
- Not built: sign in with phone number (needs an SMS provider), password reset link, deleting an account.

### T8. Seller dashboard updates
- [x] Everything in the seller dashboard is RWF (sellers sell in RWF only; the server rejects decimals for shop parts).
- [x] Payout number: the seller application asks for MTN MoMo or Airtel Money and the number; new "Payout details" tab to change them (`GET /api/seller/me`, `PATCH /api/seller/payout`). The owner's Payouts page shows this number (falls back to the seller's phone for older sellers).
- [x] Order states for each order (Awaiting payment, Paid, Handed over, Customer confirmed, Paid out) come from T6. Earnings cards: sales, waiting for the customer to confirm, owed (customer confirmed), waiting for handover, already paid out.
- [x] Approval stays with the owner: an application is always "pending"; only the owner's Sellers page can approve or suspend (unchanged, and unchanged by this task).
- [x] Tests: server 52/52 (new test: only the seller's own share counts); type-check, build and line limit pass.
- NOT TESTED in a browser or database (no Firebase or MongoDB here): applying, saving the payout number, the new cards.
- Not built: a warning if the number does not match the network (for example an Airtel number chosen as MTN), and an alert to the owner when a seller changes their payout number. Both would help against mistakes and fraud; ask if you want them.

### T9. Garage
- [x] Booking with service type (BEV service, HEV service, Diagnostics, Maintenance, Consulting, Training), vehicle type (BEV/HEV), make, model, year and issue. Consulting and Training do not ask for a vehicle. The server accepts only these six services (`shared/garage.ts`).
- [x] Garage dashboard: waiting list in order (#1 is next), "Confirm", "Start repair", "Car fixed" (invalidates the Car ID and removes the car from the public list), Cancel. Shows vehicle type and issue.
- [x] SMS wording says "Green Drive Tech Garage" for booking received (now names the service), confirmed, fixed, cancelled.
- Decision made, owner can change: no prices are shown; the page says "Prices are quoted after inspection".
- Not tested here: SMS sending, and the garage dashboard signed in (no Firebase or MongoDB in the build container). Not built: SMS when repair starts; WhatsApp channel.
- Still placeholders: opening hours, address, garage photo.

### T10. Docs and deploy
- [x] README: run locally, environment variables, placeholders list (`node scripts/check-placeholders.mjs`), who can do what, deploy steps.
- [ ] Actually deploy to Vercel, Render and MongoDB Atlas. Needs the owner's accounts and the real values; NOT done. README "Deploy" has the steps.
- Update (December 2026): the owner reports the client on Vercel (`green-drive-tech.vercel.app`) and the API on Render; `/health` returned `{"ok":true}` (pasted by the owner). Database, sign-in, the Vercel to Render link and the full smoke test are NOT verified.

### New requests (December 2026)
These replace older decisions where they differ: the navbar (see T12) and the Training service (see T15). Each task is not started unless ticked.

### T11. Responsive fixes (phones, 360 px)
- [x] Market and Garage hero headings and padding are smaller on phones; Car ID input and Check button share one row and the placeholder is shorter ("Car ID, e.g. GA-0001"); booking form, filters and part cards fit 360 px; parts show 2 per row under 600 px (price above a full-width button); tables scroll inside their box.
- [x] All in one new file `client/src/responsive.css` (loaded last): one breakpoint at 768 px and one at 600 px, like the gigo shop reference. No Tailwind added.
- Checked with screenshots at 360 px and an automatic overflow check at 360, 768 and 1280 px on 17 pages (no sideways scroll; only the queue table scrolls inside its own box). Signed-in screens and dashboards were NOT checked (no Firebase here).
- NOT done on purpose: the header still wraps to a second row on phones. The hamburger menu is T12.

### T12. Navbar
- [x] Links in this order: Home, About, Contact, Shop, Garage. Cart and Sign in (or My account and Sign out) on the right. Under 768 px: logo, cart and a hamburger (menu panel with the five links and Sign in; closes on a link, on Escape or on the button). Files: `components/Navbar.tsx`, `navbar.css`.
- Readings I chose (tell me if wrong): **About** goes to `/association` (the association's About page); **Contact** goes to `/contact` (the site contact page with hours and the message form); **Shop** goes to `/market` until T13 renames it. The cart stays in the header on every page; T13 will limit it to the shop.
- This replaces the old decision "three buttons Market, Garage, Sign in; right on phones, left on desktop" (see the line in Decisions).
- Checked with screenshots at 360, 768 and 1280 px and the overflow check on 17 pages. Signed-in menu (My account, Sign out) not seen here (no Firebase).

### T13. Shop
- [x] Rename "Market" to "Shop" in all UI text (keep old `/market` links working).
- [x] Grouped by category, 2 per row on phones (not compared with the other repo, not checked on screen). Organise it like the shop in the `gigo-business-company` repo: products grouped by category, 2 cards per row on phones. Keep the green colour; the "GiGo" name must not appear.
- [x] Cart is visible only in the shop (assumed to include product pages and checkout). Cart contents are kept.

### T15. Content
- [x] Opening hours: every day, 8:30 AM to 9:00 PM (`association.openingHours`, shown on Garage and Contact). Address "Kigali City, Rwanda" replaces the address placeholder on those two pages. The pickup address for shop orders (`PICKUP_ADDRESS`) is a different thing and is still a placeholder.
- [x] Garage services (7): BEV service, HEV service, Diagnostics, Maintenance, Car paint & body, AC, Consulting. Owner confirmed car paint and AC are offered. Descriptions are in our own words. Consulting is the only service that does not ask for a vehicle.
- [x] No academy or school (the owner says the one near us is a government-registered school): "Training" is removed from the services, the booking form, `shared/garage.ts` and the association activities. Activity 2 is now "Technical guidance". Tests check that no service or activity says training, academy or school.
- [x] Members statement (`client/src/data/association.ts`, one switch `MEMBERS_CERTIFIED`): true = "Our members are RTB-certified EV and hybrid technicians." Shown on the Association page and the Garage hero. The owner chose true while the repo is private and unfinished.
- **BEFORE SHARING THE SITE LINK: the last exam is 29 Dec 2026. If certificates are not issued yet, set `MEMBERS_CERTIFIED = false`** (then it says "completing their training at an RTB-registered school"). The Vercel address is reachable by anyone who has the link. The school's name is not used anywhere.
- Tests: server 57/57, type-check, build and line limit pass; garage page checked at 390 px.

### T16. Hero images
- [ ] The owner sent screenshots from videos (own material). Use 4 and leave out the one in front of a training centre sign; 2 slots stay as placeholders. Original landscape files (1600 px or wider) are preferred. Get consent from people shown.

### T18. Staff sign-in with Staff ID
Status: sign-in built (January 2027) and merged into `main`. Tested with mocks only, not against real Firebase or MongoDB.
- [x] Opening a dashboard asks for Staff ID (for example `GD-001`) and password, even if a customer is signed in. Staff sign-in replaces the customer sign-in in that browser.
- [x] Only the owner creates staff (full name, role, phone number, temporary password) and resets passwords. Staff change the password at first sign-in.
- [x] The first owner Staff ID is created once with a command.
- [x] Access comes from the role claim and is checked on the server. Sellers and customers keep email sign-in.
- [x] Printed staff card (owner only): full name, role, phone number, a card number (not the Staff ID) and a QR code. The QR page (`/card/<number>`) shows name, role and active or not; no phone number, Staff ID or password. Not tried on a real printer.

### T19. Part categories and vehicle filter
Status: merged into `main`; deployment not verified, not tested in a browser. PHEV counts as HEV.
- [x] Shop filter: vehicle type (BEV or HEV), make, model, year. Make, model and year already work; vehicle type is new.
- [x] Add-part form (shop staff and sellers): drop-downs for vehicle type, make, model and years instead of typed lines, several cars per part, keep "Fits all cars".
- [x] Category drop-down instead of free text, checked on the server and in CSV import. Proposed list, in shop order: Hybrid & EV battery, 12V battery, Motor & inverter, Charging, Electrical & sensors, AC & cooling, Brakes, Suspension & steering, Filters & fluids, Body & lights, Tyres & wheels, Tools & accessories, Other.
- [x] Old parts: unknown category shows as Other; no vehicle type shows under both BEV and HEV.

### T20. Shop layout on phones and grouping by make
- [x] Market home "Popular products": two products per row on phones (the Shop grid already had two).
- [x] Shop: parts are grouped under one heading per make, sorted by model; "All cars" comes last. The category filter stays.
- [x] "Neta" added to the make lists (add part, garage booking, China request); "Kia" added where missing.
- [x] One shared list of 50 makes (`shared/makes.ts`) for add part, garage booking and China request, plus "Not listed: add brand" to type any other make.
- [x] Market home shows the part photo when there is one.
- Tests 62/62, type-check, build and line limit pass. Not checked in a browser; deployment not verified.

### T21. Roles, dashboards and seller payments
Status: under discussion. Not built. Do not write code until the owner says the roles are finished. Where this differs from "Decisions", it replaces them only after it is built.

Roles and access
- Nine roles; one person can have several: Owner, Chairperson, Vice Chairperson, Secretary, Treasurer, Shop staff, Garage staff, Marketing, Seller.
- The dashboard shows 9 cards. A card asks for Staff ID and password and opens only with that role (checked on the server).
- Owner: only the project owner (two own accounts). Sees everything, changes no records, creates staff and gives roles. Set only with the Firebase key, never from the website.
- Owner's sales view: product, who sold, amount, time, customer complaint.
- Chairperson: views, approves expenses, confirms the Treasurer's report. Vice Chairperson can confirm instead (one is enough).
- Secretary receives the Treasurer's report after it is confirmed.
- Treasurer: member contributions and the association account. Treasurer and Secretary record contributions and approve each other's, never their own. Only approved payments count. The recorder can correct only while waiting or rejected.
- Garage staff: confirm and progress bookings, create bookings, view members' contribution amounts (no changes), upload diagnostics reports where necessary. A signed-in customer sees the report for their own booking.
- Shop staff: parts, orders, China requests, payment checks for the shop's own sales. Marketing: website and social media.
- The shop is not owned by the association: keep the money separate.

Who sees the list of people (not built)
- The owner sees all staff.
- Shop staff see only sellers. Proposed: view only (name, shop name, phone, status); no approving, suspending or editing, no payment numbers. Their Orders, China requests and Parts screens stay.

Printed staff card: built for one role per account (see T18). When accounts can have several roles, one card lists them all (proposed).

Sellers
- A seller is staff with a Staff ID, created only by the owner, with full name, phone and a unique shop name. The `/sell` application goes away.
- Sellers collect their own money (no payouts). Sellers confirm payment for their own parts.
- Sellers give MTN KYC details. Proposed: record the MoMo number and the name registered on MTN; the owner checks the ID, phone and name (and RDB registration and TIN for a business) and records only "checked", the date and who checked. No ID photos or numbers unless required by law or a payment company.
- Sellers see orders only after payment is confirmed. (To settle: they must see an order to confirm its payment.)
- The customer's "Delivered" marks the order completed.

Open
- How sellers collect: on their own MoMo number with manual confirmation (suggested first step), or through each seller's MoMo API.
- Ask MTN Rwanda: rules for marketplace sellers, personal number or merchant code, and API access. Ask the National Bank of Rwanda about a licence before ever collecting money for sellers.
- If the API is used: storing seller API keys encrypted.
- Orders with parts from two sellers (suggested: one order per seller).
- Refunds, and who steps in when a customer paid and the seller does not confirm.

### T22. Colours and layout like GIGO Business Company
Status: owner asked for it (January 2027). Dashboards and near-white background done on `feat/t22-design`; home page not done. Not merged.
- [ ] All colours and the arrangement of the home page and dashboards follow the `gigo-business-company` repo. The "GiGo" name must not appear.
- [ ] Home: orange hero, large white title, round photo, three figures, white product cards with blue buttons, dark footer.
- [x] Dashboards: dark navy with orange highlights, menu on the left (behind a menu button on phones), number boxes, then lists. Shop, Garage and Seller dashboards; checked with a sign-in emulator and test data.
- This replaces "keep the green colour" in T13.
- To confirm: keep the photo slider inside the hero or use one round photo; real figures for the three numbers, or remove them.

### Open question
- Association member phone numbers: show them publicly (with each member's consent) or only in a dashboard? Do not commit personal numbers to the repo (rule 5).

## Placeholders waiting for the owner
MTN MoMo number or merchant code; Airtel Money number; BK account name and number; opening hours; logo and brand colours (default green); 6 hero images; vision and mission text; payout timing; the answers to the open questions in T6, T7 and T9.

## Not decided or not verified
- Whether holding customer money and paying sellers needs a licence or approval (ask RDB, BNR or MTN Rwanda, or a lawyer, before public launch).
- Automatic MoMo, Airtel or BK payments need a merchant or API account; not planned yet.
- Check that the names "Green Drive Tech", "Green Drive Tech Garage" and the association name are free on RDB, social media and as a domain.
