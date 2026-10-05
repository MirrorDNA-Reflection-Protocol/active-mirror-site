
'use strict';
(() => {
  const dialog = document.getElementById('membership-checkout');
  const openButton = document.getElementById('membership-checkout-open');
  const form = document.getElementById('checkout-form');
  const submit = document.getElementById('checkout-continue');
  const notice = document.getElementById('checkout-notice');
  const checkButton = document.getElementById('checkout-check');
  const API = 'api/payments/';
  const PENDING_KEY = 'samantha-razorpay-test-order';
  let config = null;
  let busy = false;
  let pendingOrder = null;
  let sdkPromise = null;
  try { pendingOrder = sessionStorage.getItem(PENDING_KEY); } catch {}
  function say(message, state = 'info') { notice.textContent = message; notice.dataset.state = state; }
  async function api(path, options = {}) {
    const response = await fetch(API + path, { credentials: 'same-origin', cache: 'no-store', ...options });
    let data;
    try { data = await response.json(); } catch { throw new Error('Checkout is temporarily unavailable. No payment has been confirmed.'); }
    if (!response.ok) throw new Error(data.message || data.error?.message || 'We could not complete that step. Please try again.');
    return data;
  }
  function post(path, body) { return api(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) }); }
  function rememberOrder(orderId) {
    pendingOrder = orderId;
    try { if (orderId) sessionStorage.setItem(PENDING_KEY, orderId); else sessionStorage.removeItem(PENDING_KEY); } catch {}
    checkButton.hidden = !orderId;
  }
  function loadRazorpay() {
    if (sdkPromise) return sdkPromise;
    sdkPromise = new Promise((resolve, reject) => {
      if (typeof window.Razorpay === 'function') { resolve(window.Razorpay); return; }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => typeof window.Razorpay === 'function' ? resolve(window.Razorpay) : reject(new Error('Razorpay could not load. Nothing has been charged.'));
      script.onerror = () => reject(new Error('Razorpay could not load. Please check your connection.'));
      document.head.append(script);
    }).catch(error => { sdkPromise = null; throw error; });
    return sdkPromise;
  }
  function showMembership(data) {
    if (data.status === 'active' && data.test_mode === true) {
      const end = new Date(data.expires_at || data.expiresAt);
      const endText = Number.isNaN(end.getTime()) ? 'for this test period' : 'until ' + end.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
      say('Test payment verified. Your test membership is active ' + endText + '. Your planned allowance is 150 questions and 2 videos. Live AI and video creation are not activated.', 'success');
      form.hidden = true;
      rememberOrder(null);
      return true;
    }
    return false;
  }
  async function verifyPayment() {
    if (busy || !pendingOrder) return;
    busy = true;
    submit.disabled = true;
    checkButton.disabled = true;
    say('Checking the payment securely with Razorpay…');
    try {
      const result = await post('verify', { order_id: pendingOrder });
      if (!showMembership(result.membership || result)) {
        say('Your test payment is not confirmed yet. Access will unlock only after confirmation. You can check again.', 'info');
      }
    } catch (error) { say(error.message, 'error'); }
    finally { busy = false; submit.disabled = false; checkButton.disabled = false; }
  }
  async function prepare() {
    form.hidden = true;
    say('Checking test checkout…');
    try {
      config = await api('config');
      if (!config.configured || config.test_mode !== true) {
        say('Payment setup is in progress. Razorpay test checkout will open here once connected. No money is taken.');
        return;
      }
      await post('session');
      const membership = await api('membership');
      if (showMembership(membership.membership || membership)) return;
      form.hidden = false;
      checkButton.hidden = !pendingOrder;
      say('This is a Razorpay sandbox test. No real money is taken, and this one-time test payment does not renew automatically.');
      if (pendingOrder && new URLSearchParams(location.search).get('checkout') === 'return') await verifyPayment();
    } catch {
      say('Test checkout is temporarily unavailable. You can keep exploring the free demo; no money is taken.', 'error');
    }
  }
  async function openCheckout() {
    if (!dialog.open) dialog.showModal();
    await prepare();
  }
  openButton.addEventListener('click', openCheckout);
  document.getElementById('checkout-close').addEventListener('click', () => dialog.close());
  document.getElementById('checkout-contact').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
  checkButton.addEventListener('click', verifyPayment);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || !config?.configured || config.test_mode !== true) return;
    if (!form.reportValidity()) return;
    busy = true;
    submit.disabled = true;
    checkButton.disabled = true;
    say('Preparing your secure test checkout…');
    try {
      const Razorpay = await loadRazorpay();
      await post('session');
      const order = await post('orders', {});
      if (!order.order_id || !order.key_id?.startsWith('rzp_test_') || order.amount !== 99900 || order.currency !== 'INR') throw new Error('Test checkout could not start. Please try again.');
      rememberOrder(order.order_id);
      const result = await new Promise(resolve => {
        const checkout = new Razorpay({
          key: order.key_id,
          amount: order.amount,
          currency: 'INR',
          order_id: order.order_id,
          name: 'Samantha · Active Mirror',
          description: '30-day test membership · no real charge',
          theme: { color: '#365d45' },
          handler: response => resolve({ success: true, response }),
          modal: { ondismiss: () => resolve({ success: false }) }
        });
        checkout.on('payment.failed', () => { say('The test payment did not succeed. Access has not been activated. You can retry in checkout.', 'error'); });
        checkout.open();
      });
      if (result.success) {
        const response = result.response;
        const verified = await post('verify', { order_id: order.order_id, payment_id: response.razorpay_payment_id, signature: response.razorpay_signature });
        if (!showMembership(verified.membership || verified)) say('Your test payment is still awaiting confirmation. Access will unlock only after confirmation.');
      } else say('Test checkout closed. No membership has been activated. You can check the payment status or try again.');
    } catch (error) { say(error.message, 'error'); }
    finally { busy = false; submit.disabled = false; checkButton.disabled = false; }
    if (pendingOrder) await verifyPayment();
  });
  const returnParams = new URLSearchParams(location.search);
  if (returnParams.get('checkout') === 'return') {
    const returnedOrder = returnParams.get('order_id');
    if (returnedOrder && /^[a-zA-Z0-9_-]{1,100}$/.test(returnedOrder)) rememberOrder(returnedOrder);
    openCheckout();
  }
})();
