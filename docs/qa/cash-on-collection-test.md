# Cash on collection: test prompt

A prompt to hand to an agent (or follow by hand) before every release of the
store while it takes cash on collection. It assumes nothing: each step says
what to run and what must be true. Stop and report at the first failure, with
the command, the response and what was expected.

**Ground rules**

- Never print secrets. Read `ORDERS_WEBHOOK_URL` / `ORDERS_SHARED_SECRET` from
  `.env.local` into shell variables; never echo them.
- Every order you create is a test order. Locally and on previews they are
  tagged automatically. On the live site, the customer name must start with
  `TEST ORDER` (e.g. `TEST ORDER (QA, delete me)`), and it must not be marked
  PAID, so the clean-up can find it.
- Finish with the clean-up (section 7) and confirm it removed exactly your orders.

## 1. Checks

1. `git status` is clean and you're on the commit being released.
2. `npx tsc --noEmit`, `npm run lint` and `npm run build` all pass.
3. The build's route list has `/api/orders` and `/api/orders/[ref]` and no
   `/api/payments/*`, `/store/pay/*` or `/api/orders/[ref]/retry`.
4. The live order sheet script answers `GET <ORDERS_WEBHOOK_URL>` with
   `"version": 7` or later.

## 2. Order sheet script (offline)

Load `docs/apps-script/Code.gs` in Node with stubs for `MailApp`,
`SpreadsheetApp`, `PropertiesService` and `LockService`, and check:

1. `notifyCustomer_` for a cash order: subject ends "confirmed", the body says
   "ORDER CONFIRMED", "Pay $<total> in cash" and the branch, and does not say
   "not yet your order confirmation".
2. `notifyCustomer_` for a card order: unchanged ("received", "not yet your
   order confirmation").
3. `notifyClub_` for a cash order: subject ends "(cash on collection)", body
   says "CASH ON COLLECTION"; for a card order, "(pending payment)".
4. Print lines (kit name/number, package initials) appear in both emails.

## 3. Order API (local dev server, `npm run dev`)

POST `/api/orders` with JSON. A valid base payload:

```json
{
  "items": [{ "slug": "white-kit", "size": "140", "qty": 1 }],
  "customer": { "name": "QA Local", "phone": "70 123 456", "email": "qa@example.com", "branch": "dik-el-mahdi" },
  "payment": { "method": "cash" },
  "termsAccepted": true,
  "hp": ""
}
```

| # | Change to the base payload | Expected |
|---|---|---|
| 1 | none | 200, `ok`, `reference` ATH-YYMMDD-XXXX, `token` (24 chars), `url` /store/order/…?t=… |
| 2 | GET `/api/orders/<ref>?t=<token>` for #1 | 200, status PENDING PAYMENT, method cash, methodLabel "Cash on collection", simulated true, total 70 |
| 3 | GET with a wrong token, and with none | 404 both |
| 4 | items carry `priceUSD: 1`, `unitPriceUSD: 1` | Ignored: total is the catalogue price |
| 5 | `payment.method` "card", "bob-wallet", missing | 422, `fieldErrors.method` |
| 6 | `termsAccepted` false or missing | 422, `fieldErrors.terms` |
| 7 | bad phone ("123"), bad email ("x@"), branch "sin-el-fil" (removed) | 422 with the matching field errors |
| 8 | `hp` filled | 200 with a decoy reference that the sheet doesn't have (GET → 404) |
| 9 | items `[]`, 41 items, not an array | 400 |
| 10 | body not JSON | 400 |
| 11 | unknown slug only | 409 |
| 12 | white-kit size "110" (only the Blue Kit has 110) | 409 "not available in size 110"; blue-kit "110" → 200 |
| 13 | qty 25 | Capped at 10; qty 0 or -1 → line rejected |
| 14 | kit personalisation name "abcdefghijklmnop", number "123" | NAME cut to 10 letters, number to 2 digits, +$5 |
| 15 | personalisation on the hoodie (doesn't offer it) | Ignored, no fee |
| 16 | winter-package with initials `{"waterproof-training-jacket":"a1b2c3d4","back-bag":"xy","towel":"zz"}` | Print line "JACKET ABC / BAG XY", no fee, total 90 |
| 17 | initials on a product without them (hoodie) | Ignored |
| 18 | Christmas offer `christmas-hoodie-cap` | Price = hoodie + cap − $5 |
| 19 | six valid orders inside a minute from one address | The sixth gets 429 |
| 20 | GET `/api/orders` | 405 |
| 21 | GET `/api/payments/card/webhook`, `/store/pay/card`, POST `/api/orders/<ref>/retry` | 404 |
| 22 | three identical requests at once with the same `idempotencyKey` (a UUID) | All 200 with one reference; a later repeat returns it too |
| 23 | a new `idempotencyKey` | A new reference |
| 24 | a key that first fails (terms unticked), then succeeds | 422, then 200 with an order |

## 4. Browser flow (local, then live)

At 1440×900 and 390×844, with console errors captured:

1. Store: Christmas band, then "Wear the badge" (White Kit first with "New
   design", Blue Kit, Goalkeeper Kit), then the grid with Kits first after All,
   and the Winter Package in the navy featured band at $90.
2. Add: a Christmas offer (colour + size), the White Kit at 140 with a name and
   number (+$5), the Winter Package with jacket and bag initials (shows
   "(included)"). The bag total is the sum of the three.
3. Checkout: the Payment box reads "Cash on collection … Nothing is paid
   online"; the button says "Place order"; the note under it says the total in
   cash. Submitting with fields empty shows each error and sends nothing.
4. Fill name, phone, email, branch, tick the Terms, then press Place order
   four times as fast as possible (in a script: `b.click()` ×4 in one go). The
   button shows "Placing order…", and the sheet gets exactly one order.
5. Order page: "Order confirmed", "Thank you, <first name>", "Pay $<total> in
   cash when you collect it at <branch>", the reference, every line with its
   print line, "To pay at collection" $<total>. The bag is empty.
6. Reload the order page: same content. Remove `?t=…`: "We can't find this order".
7. No console errors from the site.

## 5. Sheet and email (live)

1. `getOrder` for the order: payment PENDING PAYMENT, one Items row per line,
   NAME TO PRINT / NUMBER filled where printed.
2. The customer email arrives: subject "… order <ref> confirmed", body "ORDER
   CONFIRMED" and "Pay $<total> in cash when you collect".
3. If `NOTIFY_EMAILS` is set, the staff email says "cash on collection".

## 6. Terms

`/terms` shows "Version 3 · In force from 1 December 2026", section 6 says
payment is in cash at collection, and the PDF button downloads the version 3
PDF.

## 7. Clean-up

Call `purgeTestOrders` with `dryRun: true`; check the list holds only your test
orders (simulated, or cash with a "TEST ORDER" name and unpaid). Then with
`dryRun: false`. Report how many orders and item rows were removed.
