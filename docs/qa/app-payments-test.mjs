// docs/qa/app-payments-test.mjs
//
// Tests app payments end to end against local stand-ins for BOB Finance and the
// order sheet. Nothing leaves this machine: no real orders, no provider calls.
//
//   npm run build && node docs/qa/app-payments-test.mjs
//
// It starts the built site twice: once as a test deployment (BOB pointed at its
// stand-in; Whish and neo on the simulator) and once as production, to check
// that nothing without production credentials is offered there. Run it after any
// change to lib/payments, the order routes or the order sheet script.

import { spawn } from "node:child_process";
import { createServer } from "node:http";

const listen = (handler) =>
  new Promise((resolve) => {
    const server = createServer((req, res) => {
      let raw = "";
      req.on("data", (c) => (raw += c));
      req.on("end", () => handler(req, raw, (status, body) => {
        res.writeHead(status, { "Content-Type": "application/json" });
        res.end(JSON.stringify(body));
      }));
    });
    server.listen(0, "127.0.0.1", () => resolve({ server, port: server.address().port }));
  });

// ── Order sheet stand-in: the rules of docs/apps-script/Code.gs ─────────────
const SECRET = "stand-in-secret";
const rows = new Map(); // reference → { payment, order, notes, gatewayId, paidWrites }
const sheet = { down: false, failNextPaid: false };
const book = await listen((req, raw, send) => {
  if (sheet.down) return send(503, {});
  const body = JSON.parse(raw);
  if (body.secret !== SECRET) return send(200, { ok: false, error: "unauthorized" });
  if (body.action === "createOrder") {
    const { order } = body;
    if (rows.has(order.reference)) return send(200, { ok: true, duplicate: true, reference: order.reference });
    rows.set(order.reference, { payment: "PENDING PAYMENT", order, notes: "", gatewayId: "", paidWrites: 0 });
    return send(200, { ok: true, reference: order.reference });
  }
  const row = rows.get(body.reference);
  if (!row) return send(200, { ok: false, error: "not found" });
  if (body.action === "markPaid") {
    if (sheet.failNextPaid) {
      sheet.failNextPaid = false;
      return send(200, { ok: false, error: "busy" });
    }
    if (row.payment === "PAID") {
      const second = row.gatewayId !== body.payment.gatewayId;
      if (second && !row.notes.includes(body.payment.gatewayId)) {
        row.notes += `SECOND PAYMENT, REFUND IT: ${body.payment.gatewayId}`;
      }
      return send(200, { ok: true, firstTime: false, secondPayment: second });
    }
    Object.assign(row, { payment: "PAID", gatewayId: body.payment.gatewayId, method: body.payment.method });
    row.paidWrites++;
    return send(200, { ok: true, firstTime: true });
  }
  if (body.action === "markFailed") {
    if (row.payment === "PENDING PAYMENT") Object.assign(row, { payment: "PAYMENT FAILED", notes: body.reason ?? "" });
    return send(200, { ok: true });
  }
  return send(200, { ok: true, payment: row.payment, order: row.order, items: [] });
});

// ── BOB stand-in: holds requests; the tests approve or reject them ──────────
const requests = new Map();
const bob = { mode: "up" }; // up | down | no-wallet
const bobServer = await listen((req, raw, send) => {
  if (req.headers.authorization !== "bearer stand-in-key") return send(401, {});
  if (bob.mode === "down") return send(503, {});
  const body = JSON.parse(raw);
  if (req.url.endsWith("/createPaymentOrder")) {
    if (bob.mode === "no-wallet") {
      return send(200, { res: false, responseError: { errCode: "1", msg: "User does not exist" } });
    }
    requests.set(body.orderId, { ...body, status: "1" });
    return send(200, { res: true, response: {} });
  }
  const found = requests.get(body.orderId);
  return found
    ? send(200, { res: true, response: found })
    : send(200, { res: false, responseError: { errCode: "2", msg: "not found" } });
});

// ── The site ────────────────────────────────────────────────────────────────
const running = [];
async function startSite(extra) {
  const port = await listen(() => {}).then(({ server, port }) => new Promise((r) => server.close(() => r(port))));
  const child = spawn("npx", ["next", "start", "-p", String(port)], {
    stdio: "ignore",
    detached: true,
    env: {
      PATH: process.env.PATH,
      HOME: process.env.HOME,
      ORDERS_WEBHOOK_URL: `http://127.0.0.1:${book.port}/`,
      ORDERS_SHARED_SECRET: SECRET,
      BOB_API_KEY: "stand-in-key",
      BOB_BASE_URL: `http://127.0.0.1:${bobServer.port}`,
      BOB_MERCHANT_PATH: "athletico",
      PAYMENTS_SIMULATOR: "1",
      ...extra,
    },
  });
  running.push(child);
  const origin = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 100; i++) {
    if (await fetch(`${origin}/robots.txt`).then((r) => r.ok, () => false)) return origin;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("the site didn't start (run npm run build first)");
}

let visitor = 0;
/** Each request comes from a new address, so the rate limits don't interfere. */
async function call(url, body) {
  const res = await fetch(url, {
    method: body === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": `10.0.${visitor >> 8}.${visitor++ & 255}` },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // A page, not JSON.
  }
  return { status: res.status, text, ...json };
}

const PHONE = () => `70 ${String(100_000 + visitor++).replace(/(...)(...)/, "$1 $2")}`;
const payload = (method, more = {}) => ({
  items: [{ slug: "back-bag", size: "ONE SIZE", qty: 1, priceUSD: 1 }],
  customer: { name: "Test Parent", phone: "70 202 030", email: "test@example.com", branch: "cornet-chahwan" },
  payment: { method, mobile: method === "bob-wallet" ? PHONE() : undefined },
  termsAccepted: true,
  ...more,
});

let site = await startSite({});

/** Places an order; `check()` is one check by the order page. */
async function place(method, more) {
  const placed = await call(`${site}/api/orders`, payload(method, more));
  if (!placed.ok) return placed;
  const url = new URL(placed.next.url, site);
  const order = {
    ...placed,
    url,
    query: url.searchParams.toString(),
    request: url.searchParams.get("a"),
    sig: url.searchParams.get("s"),
    row: rows.get(placed.reference),
  };
  order.check = async () => (await call(`${site}/api/orders/${order.reference}?${order.query}`)).order?.status;
  order.retry = async () => {
    const again = await call(`${site}/api/orders/${order.reference}/retry`, { t: placed.token });
    const next = again.next && new URL(again.next.url, site).searchParams;
    if (next?.get("a")) order.query += `&a=${next.get("a")}&s=${next.get("s")}`;
    return { ...again, request: next?.get("a") };
  };
  order.callback = (body, sig = order.sig) =>
    call(`${site}/api/payments/bob/callback/${order.reference}/${order.request}/${sig}`, body);
  return order;
}
const decide = (id, status, more) => Object.assign(requests.get(id), { status, ...more });

let failures = 0;
function expect(what, actual, wanted) {
  const ok = JSON.stringify(actual) === JSON.stringify(wanted);
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${what}${ok ? "" : `: got ${JSON.stringify(actual)}, wanted ${JSON.stringify(wanted)}`}`);
}

async function bobTests() {
  let o = await place("bob-wallet");
  const price = o.row.order.totalUSD;
  expect("BOB is asked for the catalogue price, not the browser's", [requests.get(o.request).amount, price > 1], [price.toFixed(2), true]);
  expect("BOB orders on a test system are tagged as tests", o.row.order.payment.simulated, true);
  expect("pending until approved", await o.check(), "PENDING PAYMENT");
  decide(o.request, "0");
  expect("paid: the order page sees it", await o.check(), "PAID");
  expect("repeated callback is accepted", (await o.callback({ orderId: o.request, status: 0 })).status, 200);
  await o.callback({ orderId: o.request, status: 0 });
  expect("repeated callback changes nothing", [o.row.paidWrites, o.row.notes], [1, ""]);
  decide(o.request, "-1");
  await o.callback({ orderId: o.request, status: -1 });
  expect("a late failure never undoes a payment", o.row.payment, "PAID");

  o = await place("bob-wallet");
  decide(o.request, "0");
  await o.callback({ orderId: o.request, status: 0 });
  expect("paid: the callback alone settles it (page closed)", o.row.payment, "PAID");

  o = await place("bob-wallet");
  decide(o.request, "-1");
  expect("rejected", await o.check(), "PAYMENT FAILED");
  const again = await o.retry();
  expect("retry sends a new request for the same order", [again.ok, again.request !== o.request, rows.has(o.reference)], [true, true, true]);
  expect("retry: waiting again", await o.check(), "PENDING PAYMENT");
  decide(again.request, "0");
  expect("retry: paid", [await o.check(), o.row.payment], ["PAID", "PAID"]);
  expect("a paid order isn't charged again", [(await o.retry()).request, requests.get(again.request).status], [null, "0"]);

  o = await place("bob-wallet");
  decide(o.request, "-2");
  expect("expired", [await o.check(), o.row.notes], ["PAYMENT FAILED", "BOB payment request expired"]);

  o = await place("bob-wallet");
  decide(o.request, "0", { amount: "1.00" });
  expect("wrong amount is not paid", [await o.check(), o.row.payment], ["PENDING PAYMENT", "PENDING PAYMENT"]);
  decide(o.request, "0", { amount: o.row.order.totalUSD.toFixed(2), currency: "LBP" });
  expect("wrong currency is not paid", [await o.check(), o.row.payment], ["PENDING PAYMENT", "PENDING PAYMENT"]);
  decide(o.request, "0", { currency: "USD", comments: "Athletico Store ATH 000000 XXXX" });
  expect("another order's payment is not paid", [await o.check(), o.row.payment], ["PENDING PAYMENT", "PENDING PAYMENT"]);

  o = await place("bob-wallet");
  expect("forged callback, wrong signature: refused", (await o.callback({ orderId: o.request, status: 0 }, "A".repeat(24))).status, 404);
  await o.callback({ orderId: o.request, status: 0 });
  expect("forged callback, right address, nothing paid at BOB", o.row.payment, "PENDING PAYMENT");
  expect("wrong order token reveals nothing", (await call(`${site}/api/orders/${o.reference}?t=${"A".repeat(24)}`)).status, 404);

  bob.mode = "down";
  expect("BOB down: the open order stays pending", await o.check(), "PENDING PAYMENT");
  expect("BOB down: the callback asks BOB to retry", (await o.callback({ orderId: o.request, status: 0 })).status, 503);
  const down = await place("bob-wallet");
  expect("BOB down at checkout: the order is kept, waiting", [down.ok, down.row.payment], [true, "PENDING PAYMENT"]);
  bob.mode = "up";
  decide(o.request, "0");
  expect("BOB back: paid", await o.check(), "PAID");

  bob.mode = "no-wallet";
  o = await place("bob-wallet");
  expect("no BOB wallet on that number", [o.url.searchParams.get("why"), o.row.payment], ["no-wallet", "PAYMENT FAILED"]);
  bob.mode = "up";
  expect("then retry works", (await o.retry()).ok, true);

  o = await place("bob-wallet");
  const second = await o.retry();
  decide(o.request, "0");
  await o.check();
  decide(second.request, "0");
  await o.callback({ orderId: o.request, status: 0 });
  o.request = second.request;
  o.sig = new URLSearchParams(o.query).getAll("s")[1];
  await o.callback({ orderId: second.request, status: 0 });
  expect("second payment is flagged for a refund", [o.row.paidWrites, o.row.notes], [1, `SECOND PAYMENT, REFUND IT: ${second.request}`]);

  const before = requests.size;
  sheet.down = true;
  expect("sheet down: the order is refused", (await place("bob-wallet")).status, 503);
  expect("sheet down: no payment request was sent", requests.size, before);
  sheet.down = false;

  o = await place("bob-wallet");
  decide(o.request, "0");
  sheet.down = true;
  expect("sheet down when BOB reports the payment: BOB is asked to retry", (await o.callback({ orderId: o.request, status: 0 })).status, 503);
  sheet.down = false;
  sheet.failNextPaid = true;
  await o.callback({ orderId: o.request, status: 0 });
  expect("the next callback records it, even if the first write fails", o.row.payment, "PAID");

  const key = { idempotencyKey: "checkout-key-0001-abcd" };
  const body = payload("bob-wallet", key);
  const [a, b] = await Promise.all([call(`${site}/api/orders`, body), call(`${site}/api/orders`, body)]);
  expect("double press places one order", a.reference, b.reference);
}

async function simulatorTests() {
  for (const method of ["whish", "neo"]) {
    const o = await place(method);
    const simulate = (outcome, t = o.token) => call(`${site}/api/payments/simulate`, { ref: o.reference, t, outcome });
    expect(`${method}: goes to the simulator, tagged as a test`, [o.next.kind, o.url.pathname, o.row.order.payment.simulated], ["redirect", "/store/pay/simulate", true]);
    expect(`${method}: simulator refuses a wrong token`, [(await simulate("approve", "A".repeat(24))).status, o.row.payment], [404, "PENDING PAYMENT"]);
    await simulate("decline");
    expect(`${method}: declined`, await o.check(), "PAYMENT FAILED");
    expect(`${method}: retry goes back to the simulator`, (await o.retry()).next.url.startsWith("/store/pay/simulate"), true);
    await simulate("approve");
    await simulate("approve");
    expect(`${method}: paid once, labelled as simulated`, [await o.check(), o.row.paidWrites, / \(simulated\)$/.test(o.row.method)], ["PAID", 1, true]);
  }
}

async function offerTests() {
  const page = await call(`${site}/store/checkout`);
  const order = ["BOB Wallet", "Whish", "neo"].map((label) => page.text.indexOf(`>${label}<`));
  expect("checkout offers BOB Wallet, Whish, neo, in that order", order.every((at, i) => at > (order[i - 1] ?? 0)), true);
  for (const method of ["card", "cash", "toString", undefined]) {
    expect(`method ${method}: refused`, (await place(method)).fieldErrors?.method !== undefined, true);
  }
}

async function productionTests() {
  site = await startSite({ VERCEL_ENV: "production" });
  for (const method of ["bob-wallet", "whish", "neo"]) {
    expect(`production without production credentials: ${method} refused`, (await place(method)).status, 422);
  }
  const page = await call(`${site}/store/checkout`);
  expect("production checkout offers no method", page.text.includes('name="payment-method"'), false);
  expect("production has no simulator", [
    (await call(`${site}/store/pay/simulate`)).status,
    (await call(`${site}/api/payments/simulate`, {})).status,
  ], [404, 404]);
}

try {
  await offerTests();
  await bobTests();
  await simulatorTests();
  await productionTests();
} finally {
  for (const child of running) process.kill(-child.pid);
  book.server.close();
  bobServer.server.close();
}
console.log(failures ? `\n${failures} failed` : "\nAll passed");
process.exit(failures ? 1 : 0);
