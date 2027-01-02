# Green Drive Tech

Green Drive Tech: association site, multi-vendor spare parts market and garage for BEV and HEV vehicles in Kigali, Rwanda (TypeScript full stack). Contributors: read `TASKS.md` first. All page text is English. Shop prices, delivery and seller earnings are in RWF; China parts, quotes and deposits are in USD. The two are never added together or converted unless `USD_RWF_RATE` is set.

## Features
- **Shop**: parts "Available in shop" and "Available in China"
- **Garage**: booking a service (BEV service, HEV service, Diagnostics, Maintenance, Consulting, Training) with vehicle type, car and issue; confirmed by SMS/WhatsApp. Prices are quoted after inspection
- **Customer account** (`/account`): orders (confirm receipt or report a problem), China requests, own cars and bookings
- **Association** (`/association`): about, activities, leadership, contact, join
- **Cart & Checkout**: MTN MoMo, Airtel Money or Bank of Kigali (manual: the customer enters the transaction reference, staff confirm)
- **Choose your car**: pick make, model and year in the Shop and see only the parts that fit, plus parts that fit every car. One part can fit several cars
- **Marketplace**: many sellers sell on one shop. Customers pay the company once; each seller sees only their own items; the company keeps a commission and pays sellers out (see "Marketplace sellers")
- **Order from China**: request quote, deposit, order tracking
- **Shop dashboard** (`/dashboard/shop`): orders and payment confirmation, China requests, parts (cars each part fits, prices, stock and "+ Add stock"); the owner also sees **Sellers** and **Payouts**
- **Seller dashboard** (`/dashboard/seller`): a seller's own parts and stock, their orders (mark ready / handed over) and what they earn
- **Garage dashboard** (`/dashboard/garage`): bookings and the waiting list; "Car fixed" invalidates the Car ID

## Who can do what
| Who | Signs in | Can |
|---|---|---|
| Visitor | no | browse, order as guest, book the garage, send a China request, track by Car ID or order number |
| Customer | yes (`/account`) | all of the above, plus see own orders and bookings, confirm receipt or report a problem |
| Seller | yes, owner approves | own parts and stock, own orders (ready / handed over), own earnings and payout number |
| `shop_staff` | yes (role) | shop dashboard: orders, payment confirmation, China requests, parts |
| `garage_staff` | yes (role) | garage dashboard: confirm, start repair, car fixed, cancel |
| `owner` | yes (role) | both dashboards, sellers (approve, suspend, commission), payouts, gives roles |

## Stack
- Client: React + TypeScript + Vite + React Router
- Server: Node + Express + TypeScript + Mongoose
- Database: MongoDB
- Shared types: `shared/types.ts`

## Structure
```
shared/                 types and pricing used by client and server
server/src/
  index.ts              app bootstrap (Express + MongoDB)
  config.ts             business settings from env
  middleware/           admin.ts (staff roles), seller.ts (signed-in user, seller)
  models/               one Mongoose model per file (Part, Booking, Order, ChinaRequest, Counter)
  services/queue.ts     garage waiting list logic
  routes/               one router per area (parts, bookings, queue, orders, chinaRequests)
  seed.ts               sample parts
client/src/             React app (pages: Home, Shop, Garage, Cart, Checkout, Order, dashboard/)
scripts/check-lines.mjs fails if any file is longer than 300 lines
```

Rule: no source file longer than 300 lines. Check with `node scripts/check-lines.mjs`.

## Run locally
```bash
# server
cd server && cp .env.example .env && npm install && npm run seed && npm run dev
# client (new terminal)
cd client && npm install && npm run dev
```

## Environment (server/.env)
- `MONGODB_URI` MongoDB connection string
- `FIREBASE_SERVICE_ACCOUNT` Firebase service account JSON on one line (or set `GOOGLE_APPLICATION_CREDENTIALS` to the key file path)
- `PORT` default 4000
- `CORS_ORIGINS` allowed browser origins, comma separated (default `http://localhost:5173`; in production set your Vercel URL)
- `CHINA_DEPOSIT_PERCENT` share of a China part's price paid now as deposit (placeholder: 50)
- `DELIVERY_FEE` delivery fee in RWF (placeholder: 0)
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` part photos (secret stays on the server)
- `NOTIFY_CHANNEL` (`sms` or `whatsapp`), `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM`, `TWILIO_WHATSAPP_FROM` customer messages; `DEFAULT_COUNTRY_CODE` (250), `NOTIFY_MAX_PER_PHONE_DAY` (6)
- `MOMO_NUMBER`, `MOMO_NAME`, `AIRTEL_NUMBER`, `AIRTEL_NAME`, `BK_ACCOUNT_NAME`, `BK_ACCOUNT_NUMBER`, `PICKUP_ADDRESS` shown at checkout (placeholders until set); optional `USD_RWF_RATE` (RWF per 1 USD) to show a China deposit as an RWF amount

- `COMMISSION_PERCENT` (default 10), `AUTO_CONFIRM_DAYS` (0 = off), `DISPUTES_ENABLED` (false), `SELLERS_SEE_CUSTOMER` (true): marketplace rules, see `server/.env.example`

## Placeholders
Some text is a placeholder until the association gives the real value, for example `[OPENING HOURS]`. List what is left:
```bash
node scripts/check-placeholders.mjs        # exits 1 while any are left
```
Where to fill them: payment numbers and pickup address come from server env (`MOMO_*`, `AIRTEL_*`, `BK_*`, `PICKUP_ADDRESS`); vision and mission in `client/src/data/association.ts`; hero images in `client/public/hero/`; opening hours and address in `client/src/config.ts`, `pages/Contact.tsx` and `pages/Garage.tsx`; garage photo in `pages/Garage.tsx`. The `[PHOTO]` box on a part is shown on purpose when a part has no photo, and the `[MAKE] [MODEL] [PRICE]` card on `MarketHome.tsx` is a sample card to replace with real parts.

## Customer messages (SMS / WhatsApp via Twilio)
Customers get a message when: a booking is received, confirmed, fixed or cancelled; an order is received, paid or cancelled; a China request is quoted, arrives or is ready. Set `NOTIFY_CHANNEL` and the Twilio values; with `NOTIFY_CHANNEL` empty nothing is sent. Wording is in `server/src/services/notify.ts`.
- Sending never blocks or breaks a booking or order: if Twilio fails, the error is logged and the request still succeeds.
- Each phone number gets at most `NOTIFY_MAX_PER_PHONE_DAY` messages per day (counted in memory, so it resets when the server restarts), because the public forms accept any number.
- Check with Twilio that Rwanda (+250) is supported for your sender type, and its price. WhatsApp messages sent outside a 24-hour customer conversation need a WhatsApp-approved template, which is not set up here.

## Part photos (Cloudinary)
1. Create a free Cloudinary account and copy the cloud name, API key and API secret from its dashboard into `server/.env` (and Render).
2. In the shop dashboard, add a photo when adding a part, or use "Add photo / Change photo / Remove" on any row.
Photos go from the browser straight to Cloudinary (JPG, PNG or WebP, max 5 MB), signed by the server, and are shown resized and optimised. Only images from your own Cloudinary account are accepted. Photos are stored in the `green-drive-tech/parts` folder; replacing or removing a photo, or deleting a part, also deletes the file from Cloudinary (unless another part still uses it). A photo uploaded but never saved on a part stays on Cloudinary.
The CSV import also accepts an optional `imageUrl` column with a Cloudinary URL.

## Load your real parts
Fill `server/data/parts.template.csv` (one part per row with one car: make, model, years as `2010-2013` or `2010;2011`; source `shop` or `china`; for a part that fits every car leave make and model empty and write `yes` in the `universal` column). Add more cars to a part later in the dashboard ("Edit cars"). Then:
```bash
cd server
npm run import-parts -- data/parts.csv --dry-run   # checks every row, writes nothing
npm run import-parts -- data/parts.csv             # adds new parts, updates existing ones
```
Parts are matched by part number + source (company parts only; sellers manage their own). Stock of existing parts is not overwritten (orders change it) unless you add `--update-stock`. If any row is invalid nothing is imported and the problem lines are listed.

## Deploy (Vercel + Render + MongoDB Atlas)
Do not announce the site while `node scripts/check-placeholders.mjs` still lists payment numbers, address or opening hours.

1. **MongoDB Atlas**: create a free cluster, a database user, and under Network Access allow Render (start with `0.0.0.0/0`, tighten later). Copy the connection string for `MONGODB_URI`.
2. **Firebase**: create a project, enable Email/Password sign-in, copy the web app settings (for Vercel) and a service account JSON on one line (for Render).
3. **Render** (server): New > Blueprint from this repo (`render.yaml`: build `npm run build`, start `npm start`, health check `/health`). Fill the variables marked secret in the dashboard: `MONGODB_URI`, `FIREBASE_SERVICE_ACCOUNT`, `CORS_ORIGINS` (the Vercel URL), the payment numbers, `PICKUP_ADDRESS`, Cloudinary and Twilio values. Check `https://<your-api>.onrender.com/health`.
4. **Vercel** (client): Root Directory `client`, keep "Include source files outside of the Root Directory" on (the client imports `shared/`). Set `VITE_API_URL` to the Render URL and the four `VITE_FIREBASE_*` values. `client/vercel.json` makes links like `/shop/123` work on refresh.
5. **Firebase > Authentication > Settings > Authorized domains**: add the Vercel domain.
6. **First owner**: `cd server && npm run set-role -- you@example.com owner` (with the production `FIREBASE_SERVICE_ACCOUNT` in your `.env`), sign in again, then give other staff roles.
7. **Try the whole flow once** with test data: order as a guest, pay, staff confirm, seller marks handed over, customer confirms, owner records the payout; book the garage, start repair, car fixed. The database queries are not covered by the automatic tests.
8. Rate limits: 300 requests / 15 min per IP on the API, 20 / hour on public create routes (bookings, orders, China requests). Render's free plan sleeps when idle, so the first request can take about a minute.

Before real sales, ask RDB, BNR, MTN Rwanda or a lawyer whether holding customer money and paying sellers needs a licence or approval.

## Staff auth (Firebase + RBAC)
Staff sign in with Firebase Auth (email and password). The role lives in a Firebase custom claim `role`:
- `owner`: both dashboards, and can give roles to others
- `shop_staff`: shop dashboard
- `garage_staff`: garage dashboard
- `seller`: marketplace seller dashboard only (given automatically when the owner approves a seller, never by hand)

Setup:
1. Firebase console: create a project, enable Authentication > Email/Password, add staff users.
2. Server: put the service account JSON in `server/.env` (`FIREBASE_SERVICE_ACCOUNT`).
3. Client: copy `client/.env.example` to `client/.env` and fill in the web app settings.
4. Make the first owner: `cd server && npm run set-role -- you@example.com owner`
5. After that the owner can use `POST /api/admin/roles` with `{ "email": "...", "role": "shop_staff" }` (`null` removes the role).
Users must sign in again after a role change.

## Staff ID sign-in (shop and garage dashboards)
Staff sign in with a Staff ID (`GD-001`) and password. The owner creates them in Shop dashboard > **Staff** (full name, role, phone, temporary password), resets passwords and turns accounts off. A temporary password must be changed at first sign-in. Sellers and customers keep email sign-in.
- First owner: if you already have an owner email account, sign in at `/account`, open `/dashboard/shop` > **Staff** and create your own Staff ID with the role Owner. Otherwise run `cd server && npm run create-owner -- "Full name" "phone"` with `MONGODB_URI` and the Firebase credentials in `.env`.
- Email accounts given a role with `set-role` still work. Remove that role (`npm run set-role -- you@example.com none`) after your Staff ID works.

## Marketplace sellers
1. A seller opens `/sell`, creates an account (or signs in) and sends the business name and phone. Status: **pending**.
2. The owner opens Shop dashboard > **Sellers** and clicks **Approve**. This gives the Firebase role `seller`; the seller opens "Seller dashboard" again (sign-in token is refreshed).
3. The seller adds parts (always shop parts; cars each part fits, price, stock). Customers see "Sold by ..." and can put parts of several sellers in one cart and pay once, to the company.
4. When shop staff confirm the payment, the seller sees the customer's name, phone and address, prepares the part and marks it **ready**, then **handed over**.
5. Money: for every seller in an order the server stores `gross`, the commission % that applied, `commission` and `net` at order time. Commission is `COMMISSION_PERCENT` (default 10) unless the owner sets a rate for that seller (Sellers tab; new orders only). The company's own parts, China parts, the China deposit and the delivery fee are all the company's.
6. Owner > **Payouts**: the amount owed to a seller counts only orders that are **paid and handed over**. Send the money (MTN MoMo, Airtel Money or bank), then press **Record payout** and enter the transaction reference. A sale can be paid out only once.
7. **Suspend** hides the seller's parts from the shop, blocks new orders for them and removes the seller role at once. An order a seller was already paid for cannot be cancelled here.

## Tests
`cd server && npm test` (car matching, money and currency, payments, order states, commission and payout maths, garage services, seller order privacy, stock edits). Also run `npx tsc --noEmit` in `server` and `client`, and `node scripts/check-lines.mjs`. These test the logic only: the MongoDB queries (conditional updates, `arrayFilters`) need a real database. Try the full flow once on a test database before real sales: apply as a seller, approve, list a part, order it, confirm payment, hand over, record the payout.

## API
| Method | Path | Purpose |
|---|---|---|
| GET | /api/parts?source=shop\|china&make=&model= | List parts (parts of unapproved sellers are hidden) |
| POST | /api/bookings | Create booking, returns Car ID (GA-0001) and waiting list position |
| GET | /api/queue | Public waiting list of cars in the garage |
| GET | /api/track/:carId | Public status and position by Car ID |
| GET | /api/admin/shop/ping, /api/admin/garage/ping | Check dashboard access (Bearer token) |
| POST | /api/admin/roles (owner) | Set a staff role by email |
| POST | /api/admin/uploads/sign (shop staff) | Signature for a direct photo upload to Cloudinary |
| GET | /api/bookings (garage staff) | List all bookings |
| PATCH | /api/bookings/:id (garage staff) | Update status. `done` or `cancelled` invalidates the Car ID and removes the car from the waiting list |
| GET | /api/config | Deposit percent and delivery fee |
| GET | /api/parts/:id | One part (product page) |
| POST | /api/orders | Create order. Server recomputes totals and reserves stock (409 if not enough) |
| GET | /api/orders/track/:orderNo | Public order status (no personal data) |
| POST | /api/china-requests | Customer requests a part from China, returns request number (CN-0001) |
| GET | /api/china-requests/track/:requestNo | Public status, quote and deposit |
| GET/PATCH | /api/china-requests (shop staff) | List / add quote and update status |
| GET/PATCH | /api/orders (shop staff) | List orders / confirm payment (records who and when; a payment reference can be used once), mark done, cancel (stock goes back) |
| POST/PATCH/DELETE | /api/parts (shop staff) | Manage the parts catalogue. PATCH accepts `addStock` to add to the current stock |
| POST | /api/sellers/apply (signed in) | Apply to become a seller (pending until the owner approves) |
| GET | /api/sellers/me (signed in) | Your application status |
| GET/POST/PATCH/DELETE | /api/seller/parts (seller) | A seller's own parts only |
| GET | /api/seller/orders, /api/seller/earnings (seller) | Orders with the seller's items and what they earn |
| PATCH | /api/seller/orders/:id (seller) | Mark `ready` or `handed_over` (after payment is confirmed) |
| GET/PATCH | /api/admin/sellers (owner) | List sellers / approve, suspend, set commission % |
| GET | /api/admin/payouts (owner) | What each seller is owed |
| POST | /api/admin/payouts/:sellerId (owner) | Record that a seller was paid everything owed |

## Landing page and hero images
`/` is the landing page (Association, Market, Garage). The parts shop is at `/market`. The hero slider shows the six photos in `client/public/hero/hero-1.jpg` to `hero-6.jpg`; to change them, replace the files (16:9 works best) or edit `client/src/data/hero.ts`. Interval is 3 s (`HERO_INTERVAL_MS`).

## Roadmap
1. Enter the real parts catalogue (import tool is ready, needs your data)
2. Automatic MoMo / Airtel / BK payment confirmation (needs a provider API; staff confirm by hand today)
3. Message templates approved by WhatsApp, and Kirundi/French wording (messages are English only)
4. Deploy (steps are in "Deploy" above; not done yet)
