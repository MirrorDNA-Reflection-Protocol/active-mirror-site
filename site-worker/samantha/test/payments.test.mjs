import assert from "node:assert/strict";
import test from "node:test";

import { handleSamanthaPayments, SamanthaPaymentsLedger } from "../payments.js";

const ORIGIN = "http://localhost:4173";
const KEY_ID = "rzp_test_1234567890";
const KEY_SECRET = "razorpay-test-key-secret";
const WEBHOOK_SECRET = "razorpay-separate-webhook-secret";
const SESSION_SECRET = "test-session-secret-that-is-at-least-32-characters";

class FakeStorage {
  constructor() {
    this.values = new Map();
  }
  async get(key) {
    return structuredClone(this.values.get(key));
  }
  async put(key, value) {
    this.values.set(key, structuredClone(value));
  }
  async transaction(callback) {
    return callback(this);
  }
}

class FakeDurableObjectNamespace {
  constructor(ledger) {
    this.ledger = ledger;
    this.getCount = 0;
  }
  idFromName(name) {
    return `fake:${name}`;
  }
  get() {
    this.getCount += 1;
    return { fetch: (input, init) => this.ledger.fetch(new Request(input, init)) };
  }
}

function jsonResponse(value, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function createProvider() {
  const calls = [];
  const orders = new Map();
  const payments = new Map();
  let createCount = 0;
  let onCreate = null;

  const fetch = async (url, init = {}) => {
    const parsed = new URL(url);
    const method = init.method || "GET";
    const body = init.body ? JSON.parse(init.body) : null;
    calls.push({ url, method, headers: new Headers(init.headers), body });

    if (method === "POST" && parsed.pathname === "/v1/orders") {
      createCount += 1;
      const order = {
        id: `order_TESTORDER${String(createCount).padStart(4, "0")}`,
        entity: "order",
        amount: body.amount,
        amount_paid: 0,
        amount_due: body.amount,
        currency: body.currency,
        receipt: body.receipt,
        status: "created",
      };
      orders.set(order.id, order);
      if (onCreate) return onCreate(order);
      return jsonResponse(order);
    }

    if (method === "GET" && parsed.pathname === "/v1/orders" && parsed.searchParams.has("receipt")) {
      const receipt = parsed.searchParams.get("receipt");
      const items = [...orders.values()].filter((order) => order.receipt === receipt);
      return jsonResponse({ entity: "collection", count: items.length, items });
    }

    const orderMatch = parsed.pathname.match(/^\/v1\/orders\/([^/]+)$/);
    if (method === "GET" && orderMatch) {
      const id = decodeURIComponent(orderMatch[1]);
      return orders.has(id) ? jsonResponse(orders.get(id)) : jsonResponse({ error: "not_found" }, 404);
    }

    const orderPaymentsMatch = parsed.pathname.match(/^\/v1\/orders\/([^/]+)\/payments$/);
    if (method === "GET" && orderPaymentsMatch) {
      const orderId = decodeURIComponent(orderPaymentsMatch[1]);
      const items = [...payments.values()].filter((payment) => payment.order_id === orderId);
      return jsonResponse({ entity: "collection", count: items.length, items });
    }

    const paymentMatch = parsed.pathname.match(/^\/v1\/payments\/([^/]+)$/);
    if (method === "GET" && paymentMatch) {
      const id = decodeURIComponent(paymentMatch[1]);
      return payments.has(id) ? jsonResponse(payments.get(id)) : jsonResponse({ error: "not_found" }, 404);
    }

    return jsonResponse({ error: "unexpected" }, 500);
  };

  return {
    calls,
    orders,
    payments,
    fetch,
    setCreateHandler(handler) {
      onCreate = handler;
    },
  };
}

function createHarness(overrides = {}) {
  const provider = createProvider();
  const storage = new FakeStorage();
  const ledger = new SamanthaPaymentsLedger({ storage }, {});
  const namespace = new FakeDurableObjectNamespace(ledger);
  const env = {
    RAZORPAY_KEY_ID: KEY_ID,
    RAZORPAY_KEY_SECRET: KEY_SECRET,
    RAZORPAY_WEBHOOK_SECRET: WEBHOOK_SECRET,
    SAMANTHA_SESSION_SECRET: SESSION_SECRET,
    SAMANTHA_PAYMENTS_ENABLED: "razorpay-test",
    SAMANTHA_PUBLIC_ORIGIN: ORIGIN,
    SAMANTHA_PAYMENTS: namespace,
    SAMANTHA_PAYMENTS_FETCH: provider.fetch,
    ...overrides,
  };
  return { env, provider, storage, namespace };
}

function apiRequest(path, { method = "GET", origin, cookie, body, headers = {} } = {}) {
  const requestHeaders = new Headers(headers);
  if (origin) requestHeaders.set("Origin", origin);
  if (cookie) requestHeaders.set("Cookie", cookie);
  if (body !== undefined) requestHeaders.set("Content-Type", "application/json");
  return new Request(`${ORIGIN}${path}`, {
    method,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

function cookieFrom(response) {
  const setCookie = response.headers.get("Set-Cookie");
  assert.ok(setCookie);
  return { cookie: setCookie.split(";", 1)[0], setCookie };
}

async function createGuest(env) {
  const response = await handleSamanthaPayments(
    apiRequest("/samantha/api/payments/session", { method: "POST", origin: ORIGIN }),
    env,
  );
  assert.equal(response.status, 200);
  return cookieFrom(response);
}

async function createOrder(env, cookie, body = {}) {
  const response = await handleSamanthaPayments(
    apiRequest("/samantha/api/payments/orders", { method: "POST", origin: ORIGIN, cookie, body }),
    env,
  );
  return { response, body: await response.json() };
}

async function membership(env, cookie) {
  const response = await handleSamanthaPayments(
    apiRequest("/samantha/api/payments/membership", { cookie }),
    env,
  );
  return { response, body: await response.json() };
}

async function hmacHex(secret, value) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const bytes = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
  return Buffer.from(bytes).toString("hex");
}

function markPaid(provider, orderId, paymentId, overrides = {}) {
  provider.orders.set(orderId, {
    ...provider.orders.get(orderId),
    status: "paid",
    amount_paid: 99_900,
    amount_due: 0,
    ...overrides.order,
  });
  provider.payments.set(paymentId, {
    id: paymentId,
    entity: "payment",
    order_id: orderId,
    amount: 99_900,
    currency: "INR",
    status: "captured",
    captured: true,
    ...overrides.payment,
  });
}

test("missing environment reports not-ready with no storage or provider side effects", async () => {
  const harness = createHarness({ RAZORPAY_KEY_SECRET: "" });
  const config = await handleSamanthaPayments(apiRequest("/samantha/api/payments/config"), harness.env);
  assert.deepEqual(await config.json(), {
    configured: false,
    test_mode: true,
    gateway: "razorpay",
    gateway_environment: "test",
    amount: 99900,
    amount_rupees: 999,
    currency: "INR",
    plan_id: "samantha-starter-test",
    checkout_key_id: null,
    planned: { duration_days: 30, text_credits: 150, video_credits: 2 },
  });
  const session = await handleSamanthaPayments(
    apiRequest("/samantha/api/payments/session", { method: "POST", origin: ORIGIN }),
    harness.env,
  );
  assert.equal(session.status, 503);
  assert.equal(harness.storage.values.size, 0);
  assert.equal(harness.namespace.getCount, 0);
  assert.equal(harness.provider.calls.length, 0);

  const wrongMethod = await handleSamanthaPayments(
    apiRequest("/samantha/api/payments/session", { method: "GET" }),
    harness.env,
  );
  assert.equal(wrongMethod.status, 405);
  assert.equal(wrongMethod.headers.get("Allow"), "POST");

  for (const path of ["/samantha/api/payments", "/samantha/api/payments/", "/samantha/api/payments/unknown"]) {
    const missing = await handleSamanthaPayments(apiRequest(path), harness.env);
    assert.equal(missing.status, 404);
    assert.deepEqual(await missing.json(), { ok: false, error: "not_found" });
  }
  assert.equal(harness.storage.values.size, 0);
  assert.equal(harness.namespace.getCount, 0);
  assert.equal(harness.provider.calls.length, 0);
});

test("sandbox guard rejects live keys and non-test enablement", async () => {
  for (const overrides of [
    { RAZORPAY_KEY_ID: "rzp_live_1234567890" },
    { SAMANTHA_PAYMENTS_ENABLED: "razorpay-live" },
  ]) {
    const harness = createHarness(overrides);
    const config = await handleSamanthaPayments(apiRequest("/samantha/api/payments/config"), harness.env);
    assert.equal((await config.json()).configured, false);
    const order = await handleSamanthaPayments(
      apiRequest("/samantha/api/payments/orders", { method: "POST", origin: ORIGIN, body: {} }),
      harness.env,
    );
    assert.equal(order.status, 503);
    assert.equal(harness.provider.calls.length, 0);
  }
});

test("guest cookie is hardened and browser mutations require the configured Origin", async () => {
  const { env } = createHarness();
  const blocked = await handleSamanthaPayments(
    apiRequest("/samantha/api/payments/session", { method: "POST" }),
    env,
  );
  assert.equal(blocked.status, 403);
  const { cookie, setCookie } = await createGuest(env);
  assert.match(setCookie, /^__Host-samantha_session=/);
  assert.match(setCookie, /; Path=\//);
  assert.match(setCookie, /; HttpOnly/);
  assert.match(setCookie, /; Secure/);
  assert.match(setCookie, /; SameSite=Lax/);
  const noOrigin = await handleSamanthaPayments(
    apiRequest("/samantha/api/payments/orders", { method: "POST", cookie, body: {} }),
    env,
  );
  assert.equal(noOrigin.status, 403);
});

test("order creation fixes 99900 paise INR, exposes only test key, and stores no PII", async () => {
  const { env, provider, storage } = createHarness();
  const { cookie } = await createGuest(env);
  const created = await createOrder(env, cookie, {
    amount: 1,
    currency: "USD",
    email: "should-not-persist@example.com",
    phone: "9876543210",
  });
  assert.equal(created.response.status, 201);
  assert.equal(created.body.gateway, "razorpay");
  assert.equal(created.body.key_id, KEY_ID);
  assert.equal(created.body.amount, 99_900);
  assert.equal(created.body.amount_rupees, 999);
  assert.equal(created.body.currency, "INR");
  assert.match(created.body.order_id, /^order_/);

  const call = provider.calls.find((item) => item.method === "POST");
  assert.equal(call.url, "https://api.razorpay.com/v1/orders");
  assert.equal(call.body.amount, 99_900);
  assert.equal(call.body.currency, "INR");
  assert.equal(call.body.partial_payment, false);
  assert.ok(call.body.receipt.length <= 40);
  assert.equal(call.headers.get("Authorization"), `Basic ${Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString("base64")}`);
  const persisted = JSON.stringify([...storage.values.entries()]);
  assert.equal(persisted.includes("should-not-persist@example.com"), false);
  assert.equal(persisted.includes("9876543210"), false);
  assert.equal(persisted.includes(KEY_SECRET), false);
});

test("ambiguous create timeout is reconciled by the unique exact receipt without retrying POST", async () => {
  const { env, provider } = createHarness();
  provider.setCreateHandler(() => {
    throw new Error("timeout after unknown provider outcome");
  });
  const { cookie } = await createGuest(env);
  const first = await createOrder(env, cookie);
  assert.equal(first.response.status, 201);
  assert.match(first.body.order_id, /^order_/);
  const second = await createOrder(env, cookie);
  assert.equal(second.response.status, 200);
  assert.equal(second.body.order_id, first.body.order_id);
  assert.equal(provider.calls.filter((call) => call.method === "POST").length, 1);
  assert.equal(provider.calls.filter((call) => call.method === "GET" && call.url.includes("?receipt=")).length, 1);
});

test("unreconciled create timeout freezes the reservation and never blindly retries POST", async () => {
  const { env, provider } = createHarness();
  provider.setCreateHandler((order) => {
    provider.orders.delete(order.id);
    throw new Error("timeout before provider acceptance");
  });
  const { cookie } = await createGuest(env);
  const first = await createOrder(env, cookie);
  assert.equal(first.response.status, 503);
  assert.equal(first.body.error, "order_creation_uncertain");
  assert.equal(first.body.retry_safe, false);
  const second = await createOrder(env, cookie);
  assert.equal(second.response.status, 503);
  assert.equal(second.body.error, "order_creation_uncertain");
  assert.equal(provider.calls.filter((call) => call.method === "POST").length, 1);
});

test("forged browser success and signature fail before provider verification", async () => {
  const { env, provider } = createHarness();
  const { cookie } = await createGuest(env);
  const created = await createOrder(env, cookie);
  const before = provider.calls.length;
  const verify = await handleSamanthaPayments(
    apiRequest("/samantha/api/payments/verify", {
      method: "POST",
      origin: ORIGIN,
      cookie,
      body: {
        order_id: created.body.order_id,
        payment_id: "pay_FORGED123456",
        signature: "0".repeat(64),
        status: "captured",
      },
    }),
    env,
  );
  assert.equal(verify.status, 401);
  assert.equal(provider.calls.length, before);
  assert.equal((await membership(env, cookie)).body.membership.status, "none");
});

test("wrong provider amount, currency, and owner all fail closed", async (t) => {
  const { env, provider } = createHarness();
  const first = await createGuest(env);
  const second = await createGuest(env);
  const created = await createOrder(env, first.cookie);
  const orderId = created.body.order_id;
  const paymentId = "pay_TESTPAYMENT001";
  const signature = await hmacHex(KEY_SECRET, `${orderId}|${paymentId}`);

  await t.test("cross-session ownership", async () => {
    const before = provider.calls.length;
    const response = await handleSamanthaPayments(
      apiRequest("/samantha/api/payments/verify", {
        method: "POST",
        origin: ORIGIN,
        cookie: second.cookie,
        body: { order_id: orderId, payment_id: paymentId, signature },
      }),
      env,
    );
    assert.equal(response.status, 404);
    assert.equal(provider.calls.length, before);
  });

  await t.test("wrong order amount", async () => {
    markPaid(provider, orderId, paymentId, { order: { amount: 1 } });
    const response = await handleSamanthaPayments(
      apiRequest("/samantha/api/payments/verify", {
        method: "POST",
        origin: ORIGIN,
        cookie: first.cookie,
        body: { order_id: orderId, payment_id: paymentId, signature },
      }),
      env,
    );
    assert.equal(response.status, 409);
  });

  await t.test("wrong payment currency", async () => {
    markPaid(provider, orderId, paymentId, { payment: { currency: "USD" } });
    const response = await handleSamanthaPayments(
      apiRequest("/samantha/api/payments/verify", {
        method: "POST",
        origin: ORIGIN,
        cookie: first.cookie,
        body: { order_id: orderId, payment_id: paymentId, signature },
      }),
      env,
    );
    assert.equal(response.status, 409);
    assert.equal((await membership(env, first.cookie)).body.membership.status, "none");
  });

  await t.test("partially refunded captured payment", async () => {
    markPaid(provider, orderId, paymentId, { payment: { amount_refunded: 100 } });
    const callback = await handleSamanthaPayments(
      apiRequest("/samantha/api/payments/verify", {
        method: "POST",
        origin: ORIGIN,
        cookie: first.cookie,
        body: { order_id: orderId, payment_id: paymentId, signature },
      }),
      env,
    );
    assert.equal(callback.status, 409);

    const manual = await handleSamanthaPayments(
      apiRequest("/samantha/api/payments/verify", {
        method: "POST",
        origin: ORIGIN,
        cookie: first.cookie,
        body: { order_id: orderId },
      }),
      env,
    );
    assert.equal(manual.status, 409);
    assert.equal((await membership(env, first.cookie)).body.membership.status, "none");
  });
});

test("captured payment and repeated signed webhooks grant once", async () => {
  const { env, provider, storage } = createHarness();
  const { cookie } = await createGuest(env);
  const created = await createOrder(env, cookie);
  const orderId = created.body.order_id;
  const paymentId = "pay_TESTPAYMENT002";
  markPaid(provider, orderId, paymentId);
  const signature = await hmacHex(KEY_SECRET, `${orderId}|${paymentId}`);

  const firstVerify = await handleSamanthaPayments(
    apiRequest("/samantha/api/payments/verify", {
      method: "POST",
      origin: ORIGIN,
      cookie,
      body: { order_id: orderId, payment_id: paymentId, signature },
    }),
    env,
  );
  assert.equal(firstVerify.status, 200);
  const firstBody = await firstVerify.json();
  assert.equal(firstBody.already_granted, false);
  assert.equal(firstBody.membership.status, "active");
  assert.equal(firstBody.membership.test_mode, true);
  assert.deepEqual(firstBody.membership.remaining, { text_credits: 150, video_credits: 2 });
  const expiry = firstBody.membership.expires_at;

  const secondVerify = await handleSamanthaPayments(
    apiRequest("/samantha/api/payments/verify", {
      method: "POST",
      origin: ORIGIN,
      cookie,
      body: { order_id: orderId, payment_id: paymentId, signature },
    }),
    env,
  );
  const secondBody = await secondVerify.json();
  assert.equal(secondBody.already_granted, true);
  assert.equal(secondBody.membership.expires_at, expiry);

  const rawBody = JSON.stringify({
    event: "payment.captured",
    payload: {
      payment: { entity: { id: paymentId, order_id: orderId, status: "captured" } },
    },
  });
  const webhookSignature = await hmacHex(WEBHOOK_SECRET, rawBody);
  for (let index = 0; index < 2; index += 1) {
    const webhook = await handleSamanthaPayments(
      new Request(`${ORIGIN}/samantha/api/payments/webhook`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Razorpay-Signature": webhookSignature },
        body: rawBody,
      }),
      env,
    );
    assert.equal(webhook.status, 200);
    const body = await webhook.json();
    assert.equal(body.granted, true);
    assert.equal(body.already_granted, true);
  }
  const current = await membership(env, cookie);
  assert.equal(current.body.membership.expires_at, expiry);
  assert.equal([...storage.values.keys()].filter((key) => key.startsWith("membership:")).length, 1);
});

test("manual order-only verification activates only from Razorpay captured payment data", async () => {
  const { env, provider } = createHarness();
  const { cookie } = await createGuest(env);
  const created = await createOrder(env, cookie);
  const orderId = created.body.order_id;
  const paymentId = "pay_TESTPAYMENT003";

  const pending = await handleSamanthaPayments(
    apiRequest("/samantha/api/payments/verify", {
      method: "POST",
      origin: ORIGIN,
      cookie,
      body: { order_id: orderId },
    }),
    env,
  );
  assert.equal(pending.status, 409);

  markPaid(provider, orderId, paymentId);
  const verified = await handleSamanthaPayments(
    apiRequest("/samantha/api/payments/verify", {
      method: "POST",
      origin: ORIGIN,
      cookie,
      body: { order_id: orderId },
    }),
    env,
  );
  assert.equal(verified.status, 200);
  const body = await verified.json();
  assert.equal(body.status, "active");
  assert.equal(body.membership.status, "active");
  assert.equal(body.membership.test_mode, true);
});

test("webhook raw-body HMAC uses the separate webhook secret before JSON parsing", async () => {
  const { env, provider } = createHarness();
  const response = await handleSamanthaPayments(
    new Request(`${ORIGIN}/samantha/api/payments/webhook`, {
      method: "POST",
      headers: { "X-Razorpay-Signature": "0".repeat(64) },
      body: "{not-json",
    }),
    env,
  );
  assert.equal(response.status, 401);
  assert.equal(provider.calls.length, 0);
});
