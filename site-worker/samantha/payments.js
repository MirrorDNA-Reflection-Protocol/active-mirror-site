const RAZORPAY_API_BASE = "https://api.razorpay.com/v1";
const COOKIE_NAME = "__Host-samantha_session";
const LEDGER_NAME = "samantha-payments-global-v2";
const PLAN = Object.freeze({
  id: "samantha-starter-test",
  amountPaise: 99_900,
  amountRupees: 999,
  currency: "INR",
  durationDays: 30,
  textCredits: 150,
  videoCredits: 2,
});
const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;
const MAX_JSON_BYTES = 8 * 1024;
const MAX_PROVIDER_BYTES = 64 * 1024;
const MAX_WEBHOOK_BYTES = 64 * 1024;
const PROVIDER_TIMEOUT_MS = 8_000;
const encoder = new TextEncoder();

function json(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders,
    },
  });
}

function publicOrigin(env) {
  const raw = env?.SAMANTHA_PUBLIC_ORIGIN || "https://activemirror.ai";
  try {
    const url = new URL(raw);
    if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
      return null;
    }
    return url.origin;
  } catch {
    return null;
  }
}

function isTestKey(value) {
  return typeof value === "string" && /^rzp_test_[A-Za-z0-9]{6,64}$/.test(value) && !value.includes("rzp_live_");
}

function readiness(env) {
  const binding = env?.SAMANTHA_PAYMENTS;
  return Boolean(
    env?.SAMANTHA_PAYMENTS_ENABLED === "razorpay-test" &&
      isTestKey(env?.RAZORPAY_KEY_ID) &&
      typeof env?.RAZORPAY_KEY_SECRET === "string" &&
      env.RAZORPAY_KEY_SECRET.length > 0 &&
      typeof env?.RAZORPAY_WEBHOOK_SECRET === "string" &&
      env.RAZORPAY_WEBHOOK_SECRET.length > 0 &&
      typeof env?.SAMANTHA_SESSION_SECRET === "string" &&
      env.SAMANTHA_SESSION_SECRET.length >= 32 &&
      binding &&
      typeof binding.idFromName === "function" &&
      typeof binding.get === "function" &&
      publicOrigin(env)
  );
}

function configPayload(env) {
  const configured = readiness(env);
  return {
    configured,
    test_mode: true,
    gateway: "razorpay",
    gateway_environment: "test",
    amount: PLAN.amountPaise,
    amount_rupees: PLAN.amountRupees,
    currency: PLAN.currency,
    plan_id: PLAN.id,
    checkout_key_id: configured ? env.RAZORPAY_KEY_ID : null,
    planned: {
      duration_days: PLAN.durationDays,
      text_credits: PLAN.textCredits,
      video_credits: PLAN.videoCredits,
    },
  };
}

function methodNotAllowed(methods) {
  return json({ ok: false, error: "method_not_allowed" }, 405, { Allow: methods.join(", ") });
}

function allowedBrowserOrigin(request, env) {
  return Boolean(publicOrigin(env) && request.headers.get("Origin") === publicOrigin(env));
}

function base64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function randomToken(bytes = 24) {
  const data = new Uint8Array(bytes);
  globalThis.crypto.getRandomValues(data);
  return base64Url(data);
}

async function hmacBytes(secret, message) {
  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return new Uint8Array(await globalThis.crypto.subtle.sign("HMAC", key, encoder.encode(message)));
}

function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hmacHex(secret, message) {
  return bytesToHex(await hmacBytes(secret, message));
}

async function hmacUrl(secret, message) {
  return base64Url(await hmacBytes(secret, message));
}

function constantTimeText(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const left = encoder.encode(a);
  const right = encoder.encode(b);
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let index = 0; index < left.length; index += 1) diff |= left[index] ^ right[index];
  return diff === 0;
}

async function makeSessionToken(secret, sid, expiresAt) {
  const payload = `v1.${sid}.${expiresAt}`;
  return `${payload}.${await hmacUrl(secret, payload)}`;
}

async function verifySessionToken(secret, token) {
  if (typeof token !== "string" || token.length > 256) return null;
  const parts = token.split(".");
  if (parts.length !== 4 || parts[0] !== "v1") return null;
  const [, sid, expiryText, suppliedSignature] = parts;
  if (!/^[A-Za-z0-9_-]{24,64}$/.test(sid) || !/^\d{10,16}$/.test(expiryText)) return null;
  const expiresAt = Number(expiryText);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= Date.now()) return null;
  const expectedSignature = await hmacUrl(secret, `v1.${sid}.${expiryText}`);
  if (!constantTimeText(suppliedSignature, expectedSignature)) return null;
  return { sid, expiresAt };
}

function getCookie(request) {
  for (const part of (request.headers.get("Cookie") || "").split(";")) {
    const separator = part.indexOf("=");
    if (separator >= 0 && part.slice(0, separator).trim() === COOKIE_NAME) return part.slice(separator + 1).trim();
  }
  return null;
}

async function requestSession(request, env) {
  const value = getCookie(request);
  return value ? verifySessionToken(env.SAMANTHA_SESSION_SECRET, value) : null;
}

function sessionCookie(token) {
  return `${COOKIE_NAME}=${token}; Path=/; Max-Age=${SESSION_TTL_SECONDS}; HttpOnly; Secure; SameSite=Lax`;
}

async function boundedText(request, maximum) {
  const declared = request.headers.get("Content-Length");
  if (declared && Number(declared) > maximum) throw new Error("body_too_large");
  const text = await request.text();
  if (encoder.encode(text).byteLength > maximum) throw new Error("body_too_large");
  return text;
}

async function boundedJson(request, maximum = MAX_JSON_BYTES) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("Content-Type") || "")) {
    throw new Error("json_required");
  }
  const raw = await boundedText(request, maximum);
  try {
    const value = JSON.parse(raw);
    if (!value || Array.isArray(value) || typeof value !== "object") throw new Error("invalid_json");
    return value;
  } catch (error) {
    if (error.message === "body_too_large" || error.message === "json_required") throw error;
    throw new Error("invalid_json");
  }
}

function validProviderOrderId(value) {
  return typeof value === "string" && /^order_[A-Za-z0-9]{6,64}$/.test(value);
}

function validPaymentId(value) {
  return typeof value === "string" && /^pay_[A-Za-z0-9]{6,64}$/.test(value);
}

function createCheckoutId() {
  return `sam_${Date.now().toString(36)}_${randomToken(8).toLowerCase()}`.slice(0, 36);
}

function createReceipt(checkoutId) {
  return `sam_${checkoutId.replace(/^sam_/, "")}`.slice(0, 40);
}

function ledgerStub(env) {
  const id = env.SAMANTHA_PAYMENTS.idFromName(LEDGER_NAME);
  return env.SAMANTHA_PAYMENTS.get(id);
}

async function ledgerCall(env, path, payload = null, method = "POST") {
  const response = await ledgerStub(env).fetch(`https://samantha-payments.internal${path}`, {
    method,
    headers: payload === null ? undefined : { "Content-Type": "application/json" },
    body: payload === null ? undefined : JSON.stringify(payload),
  });
  const body = await response.json().catch(() => ({ ok: false, error: "ledger_error" }));
  return { response, body };
}

function razorpayAuthorization(env) {
  return `Basic ${btoa(`${env.RAZORPAY_KEY_ID}:${env.RAZORPAY_KEY_SECRET}`)}`;
}

async function providerFetch(env, path, init = {}) {
  const fetchImpl = env?.SAMANTHA_PAYMENTS_FETCH || globalThis.fetch;
  if (typeof fetchImpl !== "function") throw new Error("provider_unavailable");
  const signal = typeof AbortSignal?.timeout === "function" ? AbortSignal.timeout(PROVIDER_TIMEOUT_MS) : undefined;
  return fetchImpl(`${RAZORPAY_API_BASE}${path}`, {
    ...init,
    signal,
    headers: {
      Accept: "application/json",
      Authorization: razorpayAuthorization(env),
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(init.headers || {}),
    },
  });
}

async function providerJson(response) {
  const raw = await response.text();
  if (encoder.encode(raw).byteLength > MAX_PROVIDER_BYTES) throw new Error("provider_response_too_large");
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    throw new Error("provider_response_invalid");
  }
}

function providerOrderMatches(order, expectedReceipt, expectedOrderId = null) {
  return Boolean(
    order &&
      (!expectedOrderId || order.id === expectedOrderId) &&
      validProviderOrderId(order.id) &&
      order.entity === "order" &&
      order.amount === PLAN.amountPaise &&
      order.currency === PLAN.currency &&
      order.receipt === expectedReceipt,
  );
}

function providerPaymentMatches(payment, order) {
  return Boolean(
    payment &&
      payment.id &&
      payment.id === order.paymentId &&
      payment.order_id === order.providerOrderId &&
      payment.status === "captured" &&
      payment.captured === true &&
      (payment.amount_refunded ?? 0) === 0 &&
      payment.amount === PLAN.amountPaise &&
      payment.currency === PLAN.currency,
  );
}

async function createProviderOrder(env, reservation) {
  const response = await providerFetch(env, "/orders", {
    method: "POST",
    body: JSON.stringify({
      amount: PLAN.amountPaise,
      currency: PLAN.currency,
      receipt: reservation.receipt,
      partial_payment: false,
      notes: { plan_id: PLAN.id, checkout_id: reservation.checkoutId },
    }),
  });
  const body = await providerJson(response);
  if (!response.ok || !providerOrderMatches(body, reservation.receipt)) throw new Error("provider_order_create_failed");
  return body;
}

async function fetchProviderOrdersByReceipt(env, receipt) {
  const response = await providerFetch(env, `/orders?receipt=${encodeURIComponent(receipt)}`, { method: "GET" });
  const body = await providerJson(response);
  if (!response.ok || !body || !Array.isArray(body.items)) throw new Error("provider_order_lookup_failed");
  return body.items;
}

async function fetchProviderOrder(env, orderId) {
  const response = await providerFetch(env, `/orders/${encodeURIComponent(orderId)}`, { method: "GET" });
  const body = await providerJson(response);
  if (!response.ok) throw new Error("provider_order_fetch_failed");
  return body;
}

async function fetchProviderPayment(env, paymentId) {
  const response = await providerFetch(env, `/payments/${encodeURIComponent(paymentId)}`, { method: "GET" });
  const body = await providerJson(response);
  if (!response.ok) throw new Error("provider_payment_fetch_failed");
  return body;
}

async function fetchProviderOrderPayments(env, orderId) {
  const response = await providerFetch(env, `/orders/${encodeURIComponent(orderId)}/payments`, { method: "GET" });
  const body = await providerJson(response);
  if (!response.ok || !body || !Array.isArray(body.items)) throw new Error("provider_order_payments_fetch_failed");
  return body.items;
}

async function handleSession(request, env) {
  if (!allowedBrowserOrigin(request, env)) return json({ ok: false, error: "origin_not_allowed" }, 403);
  const existing = await requestSession(request, env);
  if (existing) {
    const ensured = await ledgerCall(env, "/sessions", existing);
    if (ensured.response.ok) return json({ ok: true, guest: true, authenticated_account: false, test_mode: true });
  }
  const sid = randomToken(24);
  const expiresAt = Date.now() + SESSION_TTL_SECONDS * 1000;
  const token = await makeSessionToken(env.SAMANTHA_SESSION_SECRET, sid, expiresAt);
  const stored = await ledgerCall(env, "/sessions", { sid, expiresAt });
  if (!stored.response.ok) return json({ ok: false, error: "session_unavailable" }, 503);
  return json(
    { ok: true, guest: true, authenticated_account: false, test_mode: true },
    200,
    { "Set-Cookie": sessionCookie(token) },
  );
}

async function requireSession(request, env) {
  const session = await requestSession(request, env);
  if (!session) return { error: json({ ok: false, error: "guest_session_required" }, 401) };
  const lookup = await ledgerCall(env, `/sessions/${encodeURIComponent(session.sid)}`, null, "GET");
  if (!lookup.response.ok || !lookup.body.session) {
    return { error: json({ ok: false, error: "guest_session_required" }, 401) };
  }
  return { session };
}

function publicOrder(order, env) {
  return {
    ok: true,
    test_mode: true,
    gateway: "razorpay",
    key_id: env.RAZORPAY_KEY_ID,
    order_id: order.providerOrderId,
    amount: PLAN.amountPaise,
    amount_rupees: PLAN.amountRupees,
    currency: PLAN.currency,
    plan_id: PLAN.id,
    status: order.providerStatus || "created",
  };
}

async function handleOrders(request, env) {
  if (!allowedBrowserOrigin(request, env)) return json({ ok: false, error: "origin_not_allowed" }, 403);
  const auth = await requireSession(request, env);
  if (auth.error) return auth.error;
  try {
    await boundedJson(request);
  } catch (error) {
    return json({ ok: false, error: error.message }, error.message === "body_too_large" ? 413 : 400);
  }

  const checkoutId = createCheckoutId();
  const reservation = await ledgerCall(env, "/orders/reserve", {
    sid: auth.session.sid,
    checkoutId,
    receipt: createReceipt(checkoutId),
    amount: PLAN.amountPaise,
    currency: PLAN.currency,
    planId: PLAN.id,
  });
  if (!reservation.response.ok || !reservation.body.order) {
    return json({ ok: false, error: "order_unavailable" }, reservation.response.status === 409 ? 409 : 503);
  }
  const record = reservation.body.order;
  if (!reservation.body.created) {
    if (record.providerOrderId) return json(publicOrder(record, env));
    return json({ ok: false, error: "order_creation_uncertain", retry_safe: false, test_mode: true }, 503);
  }

  try {
    const providerOrder = await createProviderOrder(env, record);
    const committed = await ledgerCall(env, "/orders/commit", {
      checkoutId: record.checkoutId,
      providerOrderId: providerOrder.id,
      providerStatus: providerOrder.status,
    });
    if (!committed.response.ok || !committed.body.order) throw new Error("ledger_commit_failed");
    return json(publicOrder(committed.body.order, env), 201);
  } catch {
    // Razorpay treats receipt as the order idempotency key and supports a
    // receipt-filtered lookup. Reconcile one exact match after an ambiguous
    // create result; never issue a second create request automatically.
    try {
      const matches = (await fetchProviderOrdersByReceipt(env, record.receipt)).filter((candidate) =>
        providerOrderMatches(candidate, record.receipt),
      );
      if (matches.length === 1) {
        const committed = await ledgerCall(env, "/orders/commit", {
          checkoutId: record.checkoutId,
          providerOrderId: matches[0].id,
          providerStatus: matches[0].status,
        });
        if (committed.response.ok && committed.body.order) {
          return json(publicOrder(committed.body.order, env), 201);
        }
      }
    } catch {
      // A failed or ambiguous lookup remains frozen for operator reconciliation.
    }
    await ledgerCall(env, "/orders/uncertain", { checkoutId: record.checkoutId }).catch(() => {});
    return json({ ok: false, error: "order_creation_uncertain", retry_safe: false, test_mode: true }, 503);
  }
}

async function fetchKnownOrder(env, orderId, sid = null) {
  const result = await ledgerCall(env, `/orders/provider/${encodeURIComponent(orderId)}`, null, "GET");
  if (!result.response.ok || !result.body.order) return null;
  if (sid && result.body.order.sid !== sid) return null;
  return result.body.order;
}

async function verifyProviderState(env, order, paymentId) {
  const [providerOrder, providerPayment] = await Promise.all([
    fetchProviderOrder(env, order.providerOrderId),
    fetchProviderPayment(env, paymentId),
  ]);
  const withPayment = { ...order, paymentId };
  if (!providerOrderMatches(providerOrder, order.receipt, order.providerOrderId)) return false;
  if (providerOrder.status !== "paid" || providerOrder.amount_paid !== PLAN.amountPaise) return false;
  return providerPaymentMatches(providerPayment, withPayment);
}

async function grantVerified(env, order, paymentId) {
  const result = await ledgerCall(env, "/grants", {
    providerOrderId: order.providerOrderId,
    paymentId,
  });
  if (!result.response.ok || !result.body.membership) throw new Error("grant_failed");
  return result.body;
}

async function handleVerify(request, env) {
  if (!allowedBrowserOrigin(request, env)) return json({ ok: false, error: "origin_not_allowed" }, 403);
  const auth = await requireSession(request, env);
  if (auth.error) return auth.error;
  let input;
  try {
    input = await boundedJson(request);
  } catch (error) {
    return json({ ok: false, error: error.message }, error.message === "body_too_large" ? 413 : 400);
  }
  if (!validProviderOrderId(input.order_id)) {
    return json({ ok: false, error: "invalid_payment_proof" }, 400);
  }
  const order = await fetchKnownOrder(env, input.order_id, auth.session.sid);
  if (!order) return json({ ok: false, error: "order_not_found" }, 404);

  if (input.payment_id === undefined && input.signature === undefined) {
    try {
      const [providerOrder, payments] = await Promise.all([
        fetchProviderOrder(env, order.providerOrderId),
        fetchProviderOrderPayments(env, order.providerOrderId),
      ]);
      if (
        !providerOrderMatches(providerOrder, order.receipt, order.providerOrderId) ||
        providerOrder.status !== "paid" ||
        providerOrder.amount_paid !== PLAN.amountPaise
      ) {
        return json({ ok: false, status: "unverified", test_mode: true }, 409);
      }
      const captured = payments.find(
        (payment) =>
          validPaymentId(payment?.id) &&
          payment.order_id === order.providerOrderId &&
          payment.status === "captured" &&
          payment.captured === true &&
          (payment.amount_refunded ?? 0) === 0 &&
          payment.amount === PLAN.amountPaise &&
          payment.currency === PLAN.currency,
      );
      if (!captured) return json({ ok: false, status: "unverified", test_mode: true }, 409);
      const grant = await grantVerified(env, order, captured.id);
      return json({
        ok: true,
        test_mode: true,
        status: "active",
        already_granted: grant.alreadyGranted,
        membership: grant.membership,
      });
    } catch {
      return json({ ok: false, error: "payment_verification_unavailable" }, 503);
    }
  }

  if (!validPaymentId(input.payment_id) || !/^[a-f0-9]{64}$/i.test(input.signature || "")) {
    return json({ ok: false, error: "invalid_payment_proof" }, 400);
  }
  const expected = await hmacHex(env.RAZORPAY_KEY_SECRET, `${order.providerOrderId}|${input.payment_id}`);
  if (!constantTimeText(expected, input.signature.toLowerCase())) {
    return json({ ok: false, error: "invalid_payment_signature" }, 401);
  }
  try {
    if (!(await verifyProviderState(env, order, input.payment_id))) {
      return json({ ok: false, status: "unverified", test_mode: true }, 409);
    }
    const grant = await grantVerified(env, order, input.payment_id);
    return json({
      ok: true,
      test_mode: true,
      status: "active",
      already_granted: grant.alreadyGranted,
      membership: grant.membership,
    });
  } catch {
    return json({ ok: false, error: "payment_verification_unavailable" }, 503);
  }
}

async function handleMembership(request, env) {
  const auth = await requireSession(request, env);
  if (auth.error) return auth.error;
  const result = await ledgerCall(env, `/memberships/${encodeURIComponent(auth.session.sid)}`, null, "GET");
  if (!result.response.ok) return json({ ok: false, error: "membership_unavailable" }, 503);
  return json({ ok: true, test_mode: true, membership: result.body.membership });
}

async function handleWebhook(request, env) {
  let rawBody;
  try {
    rawBody = await boundedText(request, MAX_WEBHOOK_BYTES);
  } catch {
    return json({ ok: false, error: "invalid_webhook" }, 400);
  }
  const signature = request.headers.get("X-Razorpay-Signature") || "";
  const expected = await hmacHex(env.RAZORPAY_WEBHOOK_SECRET, rawBody);
  if (!/^[a-f0-9]{64}$/i.test(signature) || !constantTimeText(expected, signature.toLowerCase())) {
    return json({ ok: false, error: "invalid_webhook_signature" }, 401);
  }
  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return json({ ok: false, error: "invalid_webhook" }, 400);
  }
  if (!event || !["payment.captured", "order.paid"].includes(event.event)) {
    return json({ ok: true, accepted: false, reason: "event_ignored" });
  }
  const payment = event?.payload?.payment?.entity;
  const webhookOrder = event?.payload?.order?.entity;
  const orderId = payment?.order_id || webhookOrder?.id;
  const paymentId = payment?.id;
  if (!validProviderOrderId(orderId) || !validPaymentId(paymentId)) {
    return json({ ok: true, accepted: false, reason: "unknown_order" });
  }
  const order = await fetchKnownOrder(env, orderId);
  if (!order) return json({ ok: true, accepted: false, reason: "unknown_order" });
  try {
    if (!(await verifyProviderState(env, order, paymentId))) {
      return json({ ok: true, accepted: true, granted: false, status: "unverified" });
    }
    const grant = await grantVerified(env, order, paymentId);
    return json({
      ok: true,
      accepted: true,
      granted: true,
      already_granted: grant.alreadyGranted,
      test_mode: true,
    });
  } catch {
    return json({ ok: false, error: "payment_verification_unavailable" }, 503);
  }
}

export async function handleSamanthaPayments(request, env) {
  const path = new URL(request.url).pathname;
  const known = new Set([
    "/samantha/api/payments/config",
    "/samantha/api/payments/session",
    "/samantha/api/payments/orders",
    "/samantha/api/payments/verify",
    "/samantha/api/payments/membership",
    "/samantha/api/payments/webhook",
  ]);
  if (!known.has(path)) {
    if (path === "/samantha/api/payments" || path.startsWith("/samantha/api/payments/")) {
      return json({ ok: false, error: "not_found" }, 404);
    }
    return null;
  }

  if (request.method === "OPTIONS") {
    if (!allowedBrowserOrigin(request, env)) return json({ ok: false, error: "origin_not_allowed" }, 403);
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": publicOrigin(env),
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Credentials": "true",
        Vary: "Origin",
      },
    });
  }

  if (path === "/samantha/api/payments/config") {
    return request.method === "GET" ? json(configPayload(env)) : methodNotAllowed(["GET"]);
  }
  const allowedMethod = path === "/samantha/api/payments/membership" ? "GET" : "POST";
  if (request.method !== allowedMethod) return methodNotAllowed([allowedMethod]);
  if (!readiness(env)) return json({ ok: false, error: "test_payments_not_ready", test_mode: true }, 503);

  if (path === "/samantha/api/payments/session") {
    return handleSession(request, env);
  }
  if (path === "/samantha/api/payments/orders") {
    return handleOrders(request, env);
  }
  if (path === "/samantha/api/payments/verify") {
    return handleVerify(request, env);
  }
  if (path === "/samantha/api/payments/membership") {
    return handleMembership(request, env);
  }
  if (path === "/samantha/api/payments/webhook") {
    // Webhooks are server-to-server and carry no browser Origin. Their raw-body
    // HMAC with the separately configured webhook secret is the trust boundary.
    return handleWebhook(request, env);
  }
  return json({ ok: false, error: "not_found" }, 404);
}

async function internalJson(request) {
  try {
    return await boundedJson(request, MAX_JSON_BYTES);
  } catch {
    return null;
  }
}

function membershipView(record) {
  if (!record || record.expiresAt <= Date.now()) {
    return {
      status: record ? "expired_test" : "none",
      test_mode: true,
      expires_at: record ? new Date(record.expiresAt).toISOString() : null,
      plan_id: record?.planId || null,
      planned: { text_credits: PLAN.textCredits, video_credits: PLAN.videoCredits },
      remaining: { text_credits: 0, video_credits: 0 },
    };
  }
  return {
    status: "active",
    test_mode: true,
    expires_at: new Date(record.expiresAt).toISOString(),
    plan_id: record.planId,
    planned: { text_credits: record.textCredits, video_credits: record.videoCredits },
    remaining: { text_credits: record.textRemaining, video_credits: record.videoRemaining },
  };
}

export class SamanthaPaymentsLedger {
  constructor(ctx, env) {
    this.ctx = ctx;
    this.env = env;
  }

  async fetch(request) {
    const url = new URL(request.url);
    const storage = this.ctx.storage;

    if (request.method === "POST" && url.pathname === "/sessions") {
      const input = await internalJson(request);
      if (!input || !/^[A-Za-z0-9_-]{24,64}$/.test(input.sid || "") || !Number.isSafeInteger(input.expiresAt)) {
        return json({ ok: false, error: "invalid_session" }, 400);
      }
      const session = await storage.transaction(async (txn) => {
        const key = `session:${input.sid}`;
        const existing = await txn.get(key);
        if (existing) return existing;
        const created = { sid: input.sid, expiresAt: input.expiresAt, createdAt: Date.now() };
        await txn.put(key, created);
        return created;
      });
      return json({ ok: true, session });
    }

    if (request.method === "GET" && url.pathname.startsWith("/sessions/")) {
      const sid = decodeURIComponent(url.pathname.slice("/sessions/".length));
      if (!/^[A-Za-z0-9_-]{24,64}$/.test(sid)) return json({ ok: false, error: "not_found" }, 404);
      const session = await storage.get(`session:${sid}`);
      return session && session.expiresAt > Date.now()
        ? json({ ok: true, session })
        : json({ ok: false, error: "not_found" }, 404);
    }

    if (request.method === "POST" && url.pathname === "/orders/reserve") {
      const input = await internalJson(request);
      if (
        !input ||
        !/^[A-Za-z0-9_-]{24,64}$/.test(input.sid || "") ||
        !/^sam_[a-z0-9_-]{12,36}$/.test(input.checkoutId || "") ||
        !/^sam_[a-z0-9_-]{12,40}$/.test(input.receipt || "") ||
        input.amount !== PLAN.amountPaise ||
        input.currency !== PLAN.currency ||
        input.planId !== PLAN.id
      ) {
        return json({ ok: false, error: "invalid_order" }, 400);
      }
      const result = await storage.transaction(async (txn) => {
        const session = await txn.get(`session:${input.sid}`);
        if (!session || session.expiresAt <= Date.now()) return { error: "session_not_found", status: 404 };
        const sessionOrderKey = `session_order:${input.sid}`;
        const existingCheckoutId = await txn.get(sessionOrderKey);
        if (existingCheckoutId) {
          const existing = await txn.get(`checkout:${existingCheckoutId}`);
          return existing ? { order: existing, created: false } : { error: "ledger_inconsistent", status: 500 };
        }
        const order = {
          checkoutId: input.checkoutId,
          receipt: input.receipt,
          sid: input.sid,
          amount: PLAN.amountPaise,
          currency: PLAN.currency,
          planId: PLAN.id,
          state: "reserved",
          providerOrderId: null,
          providerStatus: null,
          paymentId: null,
          createdAt: Date.now(),
          verifiedAt: null,
        };
        await txn.put(`checkout:${order.checkoutId}`, order);
        await txn.put(sessionOrderKey, order.checkoutId);
        return { order, created: true };
      });
      if (result.error) return json({ ok: false, error: result.error }, result.status);
      return json({ ok: true, ...result });
    }

    if (request.method === "POST" && url.pathname === "/orders/commit") {
      const input = await internalJson(request);
      if (!input || !/^sam_[a-z0-9_-]{12,36}$/.test(input.checkoutId || "") || !validProviderOrderId(input.providerOrderId)) {
        return json({ ok: false, error: "invalid_order" }, 400);
      }
      const result = await storage.transaction(async (txn) => {
        const key = `checkout:${input.checkoutId}`;
        const current = await txn.get(key);
        if (!current) return { error: "not_found", status: 404 };
        if (current.providerOrderId && current.providerOrderId !== input.providerOrderId) {
          return { error: "provider_conflict", status: 409 };
        }
        const ownerKey = `provider_order:${input.providerOrderId}`;
        const owner = await txn.get(ownerKey);
        if (owner && owner !== input.checkoutId) return { error: "provider_conflict", status: 409 };
        const updated = {
          ...current,
          state: "provider_created",
          providerOrderId: input.providerOrderId,
          providerStatus: String(input.providerStatus || "created").slice(0, 24),
          providerUpdatedAt: Date.now(),
        };
        await txn.put(key, updated);
        await txn.put(ownerKey, input.checkoutId);
        return { order: updated };
      });
      if (result.error) return json({ ok: false, error: result.error }, result.status);
      return json({ ok: true, order: result.order });
    }

    if (request.method === "POST" && url.pathname === "/orders/uncertain") {
      const input = await internalJson(request);
      if (!input || !/^sam_[a-z0-9_-]{12,36}$/.test(input.checkoutId || "")) {
        return json({ ok: false, error: "invalid_order" }, 400);
      }
      await storage.transaction(async (txn) => {
        const key = `checkout:${input.checkoutId}`;
        const current = await txn.get(key);
        if (current && !current.providerOrderId) {
          await txn.put(key, { ...current, state: "provider_uncertain", providerUpdatedAt: Date.now() });
        }
      });
      return json({ ok: true });
    }

    if (request.method === "GET" && url.pathname.startsWith("/orders/provider/")) {
      const providerOrderId = decodeURIComponent(url.pathname.slice("/orders/provider/".length));
      if (!validProviderOrderId(providerOrderId)) return json({ ok: false, error: "not_found" }, 404);
      const checkoutId = await storage.get(`provider_order:${providerOrderId}`);
      const order = checkoutId ? await storage.get(`checkout:${checkoutId}`) : null;
      return order ? json({ ok: true, order }) : json({ ok: false, error: "not_found" }, 404);
    }

    if (request.method === "POST" && url.pathname === "/grants") {
      const input = await internalJson(request);
      if (!input || !validProviderOrderId(input.providerOrderId) || !validPaymentId(input.paymentId)) {
        return json({ ok: false, error: "invalid_grant" }, 400);
      }
      const result = await storage.transaction(async (txn) => {
        const checkoutId = await txn.get(`provider_order:${input.providerOrderId}`);
        const orderKey = checkoutId ? `checkout:${checkoutId}` : null;
        const order = orderKey ? await txn.get(orderKey) : null;
        if (!order || order.amount !== PLAN.amountPaise || order.currency !== PLAN.currency || order.planId !== PLAN.id) {
          return { error: "order_not_found", status: 404 };
        }
        if (order.paymentId && order.paymentId !== input.paymentId) return { error: "payment_conflict", status: 409 };
        const membershipKey = `membership:${order.sid}`;
        const existing = await txn.get(membershipKey);
        if (existing?.grantedOrderIds?.includes(order.providerOrderId)) {
          return { membership: membershipView(existing), alreadyGranted: true };
        }
        const now = Date.now();
        const record = existing && existing.expiresAt > now
          ? { ...existing, grantedOrderIds: [...(existing.grantedOrderIds || []), order.providerOrderId] }
          : {
              sid: order.sid,
              planId: PLAN.id,
              startedAt: now,
              expiresAt: now + PLAN.durationDays * 24 * 60 * 60 * 1000,
              textCredits: PLAN.textCredits,
              videoCredits: PLAN.videoCredits,
              textRemaining: PLAN.textCredits,
              videoRemaining: PLAN.videoCredits,
              grantedOrderIds: [order.providerOrderId],
            };
        const updatedOrder = {
          ...order,
          state: "verified_granted",
          paymentId: input.paymentId,
          providerStatus: "paid",
          verifiedAt: now,
        };
        await txn.put(membershipKey, record);
        await txn.put(orderKey, updatedOrder);
        return { membership: membershipView(record), alreadyGranted: false };
      });
      if (result.error) return json({ ok: false, error: result.error }, result.status);
      return json({ ok: true, ...result });
    }

    if (request.method === "GET" && url.pathname.startsWith("/memberships/")) {
      const sid = decodeURIComponent(url.pathname.slice("/memberships/".length));
      if (!/^[A-Za-z0-9_-]{24,64}$/.test(sid)) return json({ ok: false, error: "not_found" }, 404);
      return json({ ok: true, membership: membershipView(await storage.get(`membership:${sid}`)) });
    }

    return json({ ok: false, error: "not_found" }, 404);
  }
}
