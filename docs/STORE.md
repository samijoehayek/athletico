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
| `/store/order/[ref]?t=` | Client, reads the API | The order page: the order confirmed and the amount to bring, read from the order sheet |
| `/store/info` | Static | Collection, payment, sizing |
| `/terms` | Static | Terms and Conditions of Sale, with PDF download |
| `/api/orders` | Serverless | Validation, server-side re-pricing, saves the order |
| `/api/orders/[ref]` | Serverless | The order for the order page (token required) |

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
  methods.ts        payment methods offered at checkout (cash on collection)
  orders.ts         loads an order back from the sheet for the order page
  token.ts          signed links to order pages
lib/branches.ts     the 10 branches — collection picker, contact map and FAQ
app/components/store/   all UI
app/api/            orders, order status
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
- [x] **Kits: name and number**: included in the kit's $70 (Dec 2026; it
      was $5), up to 10 letters, 0–99, optional. The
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

The store takes **cash on collection** only (Dec 2026). Checkout has no payment
step: the order is saved to the sheet as PENDING PAYMENT with METHOD "Cash on
collection", the order page and email confirm it with the amount to bring, and
staff set it to PAID when the customer pays at the branch. If the sheet can't be
reached, the customer gets an error and no order is confirmed. The order page's
link carries an HMAC token, so a reference alone reveals nothing.

Orders from previews or a local machine are tagged as tests (`VERCEL_ENV` isn't
`production`); on the live site, name a test order's customer "TEST ORDER…" and
the sheet's clean-up (`purgeTestOrders`, v7) removes it while unpaid. Test
checklist: `docs/qa/cash-on-collection-test.md`.

App payments are being prepared on the `payment-gateways` branch
(https://test.athletico-lb.com); that branch's copy of this file describes them.

### 3.3 Order book — blocks receiving orders

The order book is a Google Sheet with an Apps Script web app
(`docs/apps-script/Code.gs`, setup steps in its header), called only by the
site's server through `lib/store/order-book.ts`. It is the shop's only store
of orders.

- **Items** tab: one row per item, in the columns of the club's paper order
  sheet (DATE, ORDER, NAME, PHONE, DESCR, SIZE, QTY, COLOR, NAME TO PRINT,
  NUMBER, BRANCH) plus PRICE, PAYMENT and a coloured STATUS dropdown. NAME is
  the player's name from checkout, or the buyer's when left empty.
- **Orders** tab: one row per order with the payment state, totals, T&C version
  and the full order as JSON in a hidden column.
- Item STATUS: `PENDING PAYMENT` → `PAID` (set by staff when the customer pays
  at the branch) → `ORDERED` → `READY FOR COLLECTION` →
  `COLLECTED`, plus `PAYMENT FAILED`, `CANCELLED`, `REFUNDED`.
- Actions `createOrder`, `markPaid`, `markFailed`, `getOrder` are idempotent
  and run under a script lock: a repeated call never duplicates a row or an
  email. The store uses `createOrder` and `getOrder`.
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
14). Earlier versions are in git history; only version 3's PDF is
still published, because cash orders were accepted under it
(1–3 Dec 2026). Versions 1 and 2 only ever applied to test orders. They feed three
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
Keep the PDF of any version real orders were accepted under: orders record it.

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
- rate limits (`lib/store/rate-limit.ts`): 5 orders a minute per IP; order-page
  reads 60 a minute per IP and 30 per order, counted after the order's token is
  checked, so nobody can lock someone else's order out
- the Apps Script URL and shared secret never reach the client bundle
- a reference that's already in the sheet gets a fresh one instead of being
  merged into someone else's order
- headers on every page: `nosniff`, `Referrer-Policy:
  strict-origin-when-cross-origin` (order links carry their token),
  `X-Frame-Options: SAMEORIGIN`, a minimal `Permissions-Policy`

**Known limitation:** the rate limits are in-memory and therefore per
serverless instance: they stop bursts, not a determined attacker. A shared
store would be the upgrade if abuse ever becomes real.

**If Google is unreachable**, the order is refused ("We couldn't save your order
just now"), and the full payload is written to the server log prefixed
`UNRECORDED ORDER`. The order book must be deployed and monitored.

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

Online payment (being prepared, section 3.2), customer accounts, automatic stock decrement, a CMS, discount codes, courier API
integration, Arabic/RTL, analytics dashboards.
