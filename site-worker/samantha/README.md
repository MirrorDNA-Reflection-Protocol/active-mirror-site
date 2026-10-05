# Samantha — Razorpay India test checkout

The user chose Razorpay for India first; international payments are deferred. The official Codex plugin `razorpay@openai-curated-remote` version 1.0.0 is installed and enabled. Plugin installation is not proof of a linked merchant account or live checkout.

This website integration uses official Razorpay Standard Checkout (`https://checkout.razorpay.com/v1/checkout.js`) and the Razorpay Orders/Payments HTTP APIs from a Cloudflare-compatible ESM backend. It is deliberately test-only. The server fixes the amount at 99900 paise (₹999), currency INR, for one 30-day test period. The working amount and planned 150 questions / 2 videos are not final merchant pricing. No automatic renewal or international payment integration is enabled.

Production `wrangler.site.jsonc` remains without payment bindings, migrations, credentials or enable flags. Missing configuration yields `configured:false` and refuses all payment/session operations before any customer data, provider call or storage write. A separate `wrangler.samantha-test.jsonc` is for local-only Durable Object runtime QA; it is not a production deployment target.

Before a provider-connected sandbox test, the merchant owner must provide approved test credentials through secure runtime configuration: `RAZORPAY_KEY_ID` (must start `rzp_test_`), `RAZORPAY_KEY_SECRET`, separate `RAZORPAY_WEBHOOK_SECRET`, and a random `SAMANTHA_SESSION_SECRET` of at least 32 characters. Do not put them in code, Git, this README, chat or command arguments. The integration is enabled only with `SAMANTHA_PAYMENTS_ENABLED=razorpay-test` and a `SAMANTHA_PAYMENTS` Durable Object binding. These values are not created by this implementation.

Test membership access is a signed HttpOnly per-browser guest session, not an email-verified multi-device account. The existing ten-question written-example counter remains separate. Confirmed test payment records provide test entitlements only; live AI/video usage and fulfilment remain unavailable.

Browser callbacks never grant access. Server-side ownership checks, Razorpay checkout/webhook signatures and provider payment status/amount/currency verification precede one idempotent entitlement grant. A pending, failed, tampered or unmatched payment cannot grant membership. Tests use synthetic provider responses and do not prove Razorpay account activation, real payment acceptance or settlement.

No live-mode endpoint toggle exists in this test implementation. A paid launch needs a separate production readiness decision, final price/tax/refund/cancellation terms, account-based entitlement/usage handling, live AI/video fulfilment, merchant approval and a controlled real payment/refund verification.
