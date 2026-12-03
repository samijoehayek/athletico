# Athletico Store — build notes & handover

The Option A ("Google Sheet") build from the proposal. No database, no admin
panel, no commerce platform. One serverless function, one Google Sheet.

---

## 1. What exists

### Routes

| Route | Rendering | Purpose |
|---|---|---|
| `/store` | Static | Landing, catalogue grid, category filtering, kit-drop band |
| `/store/[slug]` | Static, one page per product | Product detail, Kit Customiser |
| `/store/checkout` | Static shell, client form | Single-screen checkout |
| `/store/order/[ref]?t=` | Client, polls the API | The order page: pending / paid / failed (with "try again"), read from the order sheet. For BOB it also carries the request it waits on (`&a=…&s=…`) |
| `/store/pay/card` | Dynamic | Brief stop that hands the customer to the bank's payment page |
| `/store/pay/simulate` | Dynamic, non-production only | Payment simulator, for a method whose credentials aren't set |
| `/store/info` | Static | Collection, payment, sizing |
| `/terms` | Static | Terms and Conditions of Sale, with PDF download |
| `/api/orders` | Serverless | Validation, server-side re-pricing, saves the order, starts the payment |
| `/api/orders/[ref]` | Serverless | Order status for the order page (token required); for BOB, asks BOB about the request the page waits on |
| `/api/orders/[ref]/retry` | Serverless | Restart a failed payment for the same order (BOB: optionally to another number) |
| `/api/payments/card/return` | Serverless | Customer back from the bank's page (paid, declined or cancelled); checks the gateway, then redirects to the order page |
| `/api/payments/card/webhook` | Serverless | The gateway's notification, for customers who paid and closed the tab |
| `/api/payments/bob/callback/[ref]/[attempt]/[sig]` | Serverless | BOB's callback when the customer approves or rejects in the app |
| `/api/payments/simulate` | Serverless, non-production only | The simulator's approve / decline |

### Key files

```
lib/store/
  types.ts          shared shapes (browser + server)
  catalog.ts        THE PRODUCT LIST — edit prices/stock here
  pricing.ts        single source of truth for money and the collection ETA
  validate.ts       shared form validation
  cart-store.ts     cart state, backed by localStorage
  cart-context.tsx  React wrapper over the store
  order-book.ts     server client for the order sheet (Apps Script)
lib/payments/
  methods.ts        payment methods offered at checkout (BOB Wallet, card)
  providers.ts      which methods are on, and how each payment starts
  mpgs.ts           Mastercard Gateway client, and THE rule for "this card payment is paid"
  card.ts           starts a card attempt; settles the sheet from what the gateway reports
  bob-api.ts        BOB Finance client, and THE rule for "this BOB payment is paid"
  bob.ts            sends a BOB request; settles the sheet from what BOB reports
  origin.ts         the site's public address, for return and callback URLs
  orders.ts         loads an order back from the sheet for the order page
  token.ts          signed links to order pages, and BOB requests bound to their order
lib/branches.ts     the 10 branches — collection picker, contact map and FAQ
app/components/store/   all UI
app/api/            orders, order status / retry, payment simulator
docs/apps-script/Code.gs the Google Apps Script for the order book
```

### Design

Inherits the existing system with no additions: navy `#0B3E80`, off-white
`#F1EAEA`, accent `#2B87C8`, yellow `#FFE400`; QB One for display type, Outfit
for body; zero border radius throughout; the site's square outline buttons that
fill with `#2B87C8` on hover; the diagonal clip-path split from the Achievements
hero; the `background-clip:text` image fill from the Statistics wordmark; and
`group-hover:scale-105 duration-700` on imagery. No new dependencies were added.

---

## 2. Running it

```bash
npm run dev      # http://localhost:3000/store
npm run build    # production build
npm run lint
```

Copy `.env.local.example` to `.env.local` and fill it in. The store runs without
any environment variables — it just can't record an order, and the checkout
shows placeholder payment details with a visible "setup pending" notice.

---

## 3. WHAT WE NEED FROM THE CLUB

Everything below is currently a placeholder. Nothing here blocks development —
it blocks **launch**.

### 3.1 Product content

The catalogue now holds the club's real range: 23 products built from the 29
lines of `merch price list.xlsx` (colours of the same item are one product with
swatches), with the club's photos in `public/store/products/`. The photos are
normalised by script: white background, trimmed, centred in a 1280×1600 (4:5)
frame, JPEG q82.

Still open with the club:

- [x] **Sizes**: from the supplier's size chart (`SIZES CHART.pdf`, Nov 2026),
      in `lib/store/sizes.ts`. Clothing runs kids 120–160 (height in cm) and
      adult S–3XL, the chart's ASIA column ("Asia (default)" in the size
      guide); only the Blue Kit also comes in 110 (Dec 2026). Socks and sock sleeves are
      KIDS/ADULT; the cheer parent T-shirt is adult only; bags, bottle, towel,
      scarf, fanion and cap are ONE SIZE.
- [x] **27 Nov price list**: prices unchanged. Black thermals dropped (as on the
      list). Added: Half Zip $70, Microfiber Towel $20, Kit (blue/white) $70 and
      Goalkeeper Kit (orange/black) $70 ("includes shirt, short and socks"), and
      the Winter Package $90 (waterproof jacket + back bag + microfiber towel,
      sold as one line like the Christmas offers).
- [x] **Kits (Dec 2026)**: White Kit (new design, default), Blue Kit and
      Goalkeeper Kit (orange/black), shown large in the "Wear the badge"
      section after the Christmas band (`OfficialKits.tsx`, `OFFICIAL_KITS`) and
      first in the filters. `/store/kit` redirects to the White Kit.
- [x] **Winter Package**: free initials on the jacket and the bag (up to 3
      letters each, `bundle.initials`), printed on the sheet as "JACKET AB /
      BAG CD". It has the featured band (instead of the Tracksuit) and leads
      the Winter Collection.
- [x] **Kits: name and number**: $5, up to 10 letters, 0–99, optional. The
      preview uses each colour's back from the club's photo with the "NAME 10"
      placeholder painted out (`kit-back-*.jpg`, `Colourway.back`), printed
      where the placeholder was. Replace them with flat back photos if the
      club ever sends some. The order sheet gets NAME TO PRINT and NUMBER.
- [x] **Photos (27 Nov set)**: sharper photos for bags, fanion, scarf, cotton
      shirt and short, techshirt, sleeveless, sweat pant and white thermals;
      first photos for the blue thermals and white sock sleeves. Framed with
      `node scripts/normalise-product-photo.mjs "<source>" <name>`.
- [x] **Cheer parent T-shirt**: three designs: I Raise Champions, Athletico
      S.C. Since 2006, 12th Player.
- [x] **Size guide**: the chart's ASIA / EU / USA / BRA conversion, opened from
      "Size guide" on every product sized from the chart. The chart has no
      body measurements.
- [ ] **Long-sleeve polos** (white, black): photographed but not priced, so not
      listed.
- [ ] **Match uniform**: not sold at launch. The Kit Customiser (name and number
      on the back) is still in the code for when it is; it needs a price, sizes,
      a front photo and a flat straight-on photo of the back.

### 3.2 Payments

**On `main` (athletico-lb.com), the store takes cash on collection only (Dec
2026).** Checkout has no payment step: the order is saved to the sheet as
PENDING PAYMENT with METHOD "Cash on collection", the order page and email
confirm it with the amount to bring, and staff set it to PAID when the customer
pays at the branch. Orders from previews or a local machine are tagged as tests
(`VERCEL_ENV` isn't `production`); on the live site, name a test order's
customer "TEST ORDER…" and the sheet's clean-up (`purgeTestOrders`, v7) removes
it while unpaid. Test checklist: `docs/qa/cash-on-collection-test.md`.

**BOB Wallet and card payments** are built and live on the `payment-gateways`
branch, at https://test.athletico-lb.com, for the bank's testing. Everything
below in this section describes that branch; it comes back to `main` once the
bank's production credentials arrive.

Two methods, each offered at checkout only once its credentials are set
(`lib/payments/providers.ts`):

- **BOB Wallet**: the customer enters their BOB Finance mobile number and
  approves a payment request in the BOB app (BOB merchant checkout API).
- **Card**: Visa / Mastercard on Bank of Beirut's Mastercard Gateway hosted
  payment page; card details never touch this site.

The flow is the same for both:
1. `/api/orders` re-prices the cart, validates, and writes the order to the
   order sheet as PENDING PAYMENT. If the sheet can't be reached the customer
   gets an error and no payment starts.
2. The payment starts: a redirect to the payment page, or a BOB push.
3. The customer lands on `/store/order/ATH-…?t=…`, which polls the order's
   status. The link carries an HMAC token, so a reference alone reveals nothing.
4. When the gateway confirms, the order sheet's `markPaid` flips the order and
   its items to PAID, once; a failure flips them to PAYMENT FAILED and the page
   offers "try again" (same order, new payment attempt).

**How a card payment is confirmed.** The site never believes the browser or a
notification. The customer's return, a cancel and the webhook only name the
payment attempt; `reconcileCardAttempt` then asks the gateway, and the order is
PAID only if the gateway says `result=SUCCESS`, `status=CAPTURED`, the full order
total was captured, and the currency is USD (`classifyGatewayOrder`). This also
replaces the plan's `successIndicator` comparison, which would have needed
storing a value per attempt and could never be enough on its own.

Each attempt has its own gateway order id (`ATH-261109-K4P2-3F9A0C`), because the
gateway refuses to reuse one after a failure. A second charge on a paid order
(an old payment page left open, say) is flagged "SECOND PAYMENT, REFUND IT" in
the sheet's NOTES column. A captured amount that doesn't match the order leaves
it unpaid and logs `AMOUNT MISMATCH`. Refunds are done in the merchant portal.

Testing cards: with `MPGS_MERCHANT_ID=TESTATHLETICO`, use Mastercard
`5123450000000008`, CVV `100`. The expiry decides the outcome: `01/39` approved,
`05/39` declined. The 3-D Secure screen is an emulator with a result dropdown.
Orders on a test merchant are tagged as tests in the sheet and emails, and a
`TEST…` merchant is refused on production unless `PAYMENTS_TEST_ON_PRODUCTION=1`
is set there, for testing on the live site before launch. Checkout then shows a
"Test mode" notice. The switch does nothing with production credentials.

**How a BOB payment is confirmed.** `/api/orders` sends BOB a payment request
(`createPaymentOrder`) for the customer's BOB number; BOB pushes it to their app.
The order page then checks every few seconds, and each check asks BOB about the
request (`paymentOrder/detail`). BOB's callback does the same for a customer who
closed the page. The callback isn't signed, so it never decides anything on its
own: the order is PAID only if BOB reports status `0`, for this order (the
request's comment carries the reference), in full, in USD (`classifyBobOrder`).

Each request has its own 20-digit BOB order id (BOB's format). The order page
URL and the callback URL carry it with an HMAC binding it to the order, which is
how either finds the order with no database. Details from BOB's doc that shape
the code:
- Mobile numbers are `+961` + 8 digits; an `03` number keeps its 0
  (`03 390 994` → `+96103390994`). `toBobMobile` normalises what customers type.
- Status `1` pending, `0` paid, `-1` rejected, `-2` expired. Rejected and expired
  are only recorded by the order page, which knows the current request: a late
  callback about an older request can't fail an order whose new one is pending.
- If BOB refuses the request outright (no wallet on that number, not enough
  balance), the order page says why and lets the customer try another number.
- After a minute without approval the page offers "Send it again". If both
  requests get approved, the second is flagged "SECOND PAYMENT, REFUND IT".
  Refunds are done by BOB (`reversePaymentOrder`, not wired up) or by the club.
- BOB only accepts calls from whitelisted IPs. For testing, that's the
  developer's Mac (run the site locally); for production, a relay server with a
  fixed IP, since Vercel's IPs change.

A method whose credentials aren't set can be replaced by the simulator:
`PAYMENTS_SIMULATOR=1` on local and preview deployments (never on production).
Its page has Approve / Decline buttons that drive the real order sheet, and
simulated orders are marked "(simulated)" and "[TEST]" in the sheet and emails.

- [x] Card, test: merchant ID and integration password (step 5).
- [x] Card, webhook: registered in the test portal and `MPGS_WEBHOOK_SECRET`
      set on Vercel (9 Nov). The production portal needs the same (see plan 9.2).
- [ ] Card, live: production merchant ID, password and host from Bank of Beirut.
- [x] BOB Wallet: built and tested against a stand-in for BOB's API (step 6).
- [ ] BOB Wallet, test: UAT API key and merchant path from BOB, and an answer on
      the IP whitelist (asked 16 Nov; the Mac's home IP isn't fixed).
- [ ] BOB Wallet, live: production key, relay server's IP whitelisted.

### 3.3 Order book — blocks receiving orders

The order book is a Google Sheet with an Apps Script web app
(`docs/apps-script/Code.gs`, setup steps in its header), called only by the
site's server through `lib/store/order-book.ts`. It is the shop's only store
of orders.

- **Items** tab: one row per item, in the columns of the club's paper order
  sheet (DATE, ORDER, NAME, PHONE, DESCR, SIZE, QTY, COLOR, NAME TO PRINT,
  NUMBER, BRANCH) plus PRICE, PAYMENT and a coloured STATUS dropdown. NAME is
  the player's name from checkout, or the buyer's when left empty.
- **Orders** tab: one row per order with the payment state (written by the
  site only), totals, gateway references, T&C version and the full order as
  JSON in a hidden column.
- Item STATUS: `PENDING PAYMENT` → `PAID` (set by the site once a payment is
  verified; until the payment integrations land, staff set it by hand after
  checking the BOB reference) → `ORDERED` → `READY FOR COLLECTION` →
  `COLLECTED`, plus `PAYMENT FAILED`, `CANCELLED`, `REFUNDED`.
- Actions `createOrder`, `markPaid`, `markFailed`, `getOrder` are idempotent
  and run under a script lock: a repeated payment notification never
  duplicates a row or an email.
- On a new order it emails the staff in `NOTIFY_EMAILS` and sends the customer
  the acknowledgement of receipt (clause 5.2 of the Terms).

Still needed:

- [x] A Google account to own the sheet: the club's marketing account.
- [ ] The **staff email addresses** for new orders (`NOTIFY_EMAILS`).
- [ ] Deploy it and set `ORDERS_WEBHOOK_URL` + `ORDERS_SHARED_SECRET` on Vercel.

### 3.4 Collection

Every order is collected, free, from one of the 10 branches in
`lib/branches.ts`, and is ready within 10–15 days (`COLLECTION_ETA` in
`lib/store/pricing.ts`). There is no delivery and no returns policy on the site.

### 3.5 Housekeeping

- [ ] Real social links in `app/components/Footer.tsx` (still `facebook.com`,
      `instagram.com`, … placeholders — pre-existing, not introduced here).
- [ ] `NEXT_PUBLIC_SITE_URL` set to the live domain so social share images resolve.

---

## 4. Terms and Conditions of Sale

The club's T&C live in `lib/legal/`: `terms.ts` holds the version in force
(`TERMS_VERSION`). Version 4 (3 Dec 2026, `terms-of-sale-2026-12-03.ts`) is the
club's updated text (source: `docs/legal/club-terms-of-sale-2026-12-03.pdf`:
all sales final, 4 hours to change printing, operation@athleticosc.com) with
only payment set to cash on collection (5.1, 5.3, 5.5, section 6, 9.3.3–9.3.4,
14). The `payment-gateways` branch publishes the club's text verbatim, which has
BOB Finance and card payment. Version 3 (1 Dec 2026, `terms-of-sale-2026-12-01.ts`) is
version 2 with payment in cash on collection (5.1, 5.3, 5.5, section 6, 9.3,
14); the `payment-gateways` branch stays on version 2. Version 2 (30 Nov 2026, `terms-of-sale-2026-11-30.ts`) is
version 1 (`terms-of-sale-2026-11.ts`, the club's Google Doc verbatim) with its
factual errors about the shop corrected: collection only, no accounts, BOB
Wallet and card payments confirmed automatically, e-mail only, card refunds to
the card, the second 9.4 renumbered 9.5, and no reference to a Privacy and
Cookie Policy (none exists), and the return authorization number sent by
e-mail (9.2.1). Confirmed by the club: prices include VAT (4.1), the legal name
is "Athletico Club SC", and the contact in 7 and 16 is right. They feed three
things that must never disagree:

- `/terms`: the web page (contents with jump links, numbered clauses,
  e-mails and phone numbers tappable), plus a "Cookies & storage" note that is
  not part of the Terms;
- the PDF behind its "Download PDF" button, `public/legal/…pdf`, which is the
  same page printed by `scripts/build-terms-pdf.sh` (A4, page numbers);
- the checkout: a required "I have read and accept…" checkbox. The server
  refuses an order without it and stamps the order with `termsVersion`, which
  the order sheet records (clause 1.2 of the Terms).

To publish a new version, follow the steps at the top of `lib/legal/terms.ts`.
Keep old PDFs: orders point at the version they were accepted under.

## 5. Editing the catalogue

`lib/store/catalog.ts` is the whole catalogue. It is a typed file, so a
malformed product fails the build rather than reaching production, and every
price change is recorded in git.

Stock is set by hand per size:

```ts
variants: sizes("ATH-TRK", CLOTHING, { "140": "low", "2XL": "out" }),
```

`"in"` (default) · `"low"` shows a *Last few* badge · `"out"` renders the size
struck through and is rejected by the server if someone forces it.

Changing a price or stock state is a one-line edit and a deploy.

A product can appear under more than one section of the price list
(`categories: ["cheer", "gadgets"]` for the cap), and `featured: true` puts it in
the navy band inside the grid, headed by its first section's name.

### Packages and Christmas offers

`pack()` in `lib/store/catalog.ts` sells several items as one line: the first
item's colours, sizes and stock, the others one size. The Winter Package is one,
in the grid; the Christmas offers are the others.

`OFFERS` in `lib/store/catalog.ts`: the hoodie plus one item, sold as one line
(the sheet reads `HOODIE + CAP`, size, colour; SKUs `ATH-XMS-…`). They show in
the "Gift the passion" band under the store hero (`ChristmasOffers.tsx`), not
in the grid. The colours, sizes and stock are the hoodie's; an offer sells out
if its extra item does. "Save $X" and the struck-through price show only when
the offer costs less than its items bought separately.

- Price: always `CHRISTMAS_DISCOUNT_USD` ($5) less than the hoodie and the
  extra item bought separately (Hoodie + Cap $50, + Water Bottle $50, + Scarf $45).
- Pictures: `node scripts/build-offer-images.mjs` rebuilds them (and the
  Winter Package's) from the product photos; run it after replacing any photo
  they use.
- End of season: `CHRISTMAS_OFFERS_ON = false` removes the band and the offer
  pages, and the server stops accepting them.

---

## 6. Security notes

The browser sends **product IDs and quantities only** — never prices. Every
total is recomputed server-side in `/api/orders` from `catalog.ts`. This is
verified: posting a forged `$1` price for a `$45` jersey still charges $45.

Also enforced server-side:

- personalisation fees can't be forged onto products that don't offer it, or
  skipped on products that do
- sold-out variants are rejected
- quantities are clamped to 10 per line
- honeypot field returns a fake success so bots don't retry
- rate limits (`lib/store/rate-limit.ts`): 5 orders a minute per IP; retries
  10 per IP and 5 per order in 10 minutes; order-page checks 120 a minute per
  IP and 60 per order; 4 BOB requests per phone number in 10 minutes (each one
  rings someone's phone). Limits on an order are only counted after its token
  is checked, so nobody can lock someone else's order out
- the Apps Script URL and shared secret never reach the client bundle
- a test setup can't settle a real order and the live one can't settle a test
  order (the order's test tag is fixed when it's placed); the simulator refuses
  orders that aren't tagged as tests, since local and preview share the sheet
- a reference that's already in the sheet gets a fresh one instead of being
  merged into someone else's order
- headers on every page: `nosniff`, `Referrer-Policy:
  strict-origin-when-cross-origin` (order links carry their token),
  `X-Frame-Options: SAMEORIGIN`, a minimal `Permissions-Policy`

**A payment is never left unrecorded quietly.** "Mark paid" is retried
(`callOrderBookPersistently`); the order page asks the gateway or BOB about the
open attempt on every check, not only their notifications; and if all of that
fails, the server log has `UNRECORDED PAYMENT` with everything needed to fix it
by hand. The order sheet script doesn't lock for reads (version 6), so the
order page's checks never make a payment wait.

**Known limitation:** the rate limits are in-memory and therefore per
serverless instance: they stop bursts, not a determined attacker. A shared
store would be the upgrade if abuse ever becomes real.

**If Google is unreachable**, the order is refused before any payment starts
("We couldn't save your order… nothing has been charged"), and the full
payload is written to the server log prefixed `UNRECORDED ORDER`. The order
book must be deployed and monitored.

---

## 7. Deliberate deviations from the proposal

1. **The pinned gallery uses CSS `sticky`, not GSAP ScrollTrigger.** Identical
   visual result, survives resize and orientation change with no cleanup, and
   avoids a scroll-listener lifecycle bug class. GSAP remains in the project for
   the Activities carousel.
2. **The catalogue grid entrance is a CSS animation, not Framer Motion.** The
   first implementation used Framer Motion's `initial`, which server-rendered
   every product card at `opacity: 0` — the store's primary content was
   invisible until JavaScript hydrated. It now uses the `fadeInUp` keyframes
   already defined in `globals.css`, which run on paint regardless of JS.
   Framer Motion still drives the cart drawer, size-guide drawer and lightbox.
3. **`next.config.ts` has `dangerouslyAllowSVG`** so `next/image` can serve
   SVGs. Safe here because every SVG is our own file in `/public`. The store
   no longer uses any; it stays for site graphics such as `/brand/arrow.svg`.

---

## 8. Not included (per the proposal)

BOB Wallet and card payments were outside the original proposal and are now
being added (section 3.2). Still not included: customer accounts, automatic stock decrement, a CMS, discount codes, courier API
integration, Arabic/RTL, analytics dashboards.
