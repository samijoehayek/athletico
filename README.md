# Athletico Sports Club website

The club's website and online store: [athletico-lb.com](https://athletico-lb.com).
Next.js (App Router), React, TypeScript and Tailwind CSS, hosted on Vercel.

## Run it

```bash
npm install
cp .env.local.example .env.local   # then fill in the values
npm run dev                         # http://localhost:3000
```

`npm run lint` and `npm run build` must pass before anything is pushed.

## Branches

- `main` is the live site. The store takes cash on collection.
- `payment-gateways` holds the online payment work, live for testing at
  [test.athletico-lb.com](https://test.athletico-lb.com). It is merged back once
  a payment provider's production account is active.

## Where things are

- `docs/STORE.md`: how the store works: catalogue, orders, payments, Terms.
- `docs/BLOG.md`: how to publish a blog article.
- `docs/qa/cash-on-collection-test.md`: the test to run before each release.
- `docs/apps-script/Code.gs`: the Google Apps Script behind the order sheet.
- `CLAUDE.md`: project conventions.
