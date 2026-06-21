// ============================================================================
//  POST /.netlify/functions/create-checkout-session
//  Creates an embedded Checkout Session and returns its client secret.
//  The browser never sees prices we trust — we look them up here.
// ============================================================================
const Stripe = require('stripe');
const {
  CATALOG, discountPercent, ALLOWED_COUNTRIES, CURRENCY,
} = require('./lib/config');

const stripe = Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2026-05-27.dahlia',
});

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return json(405, { error: 'Method not allowed' });
  }
  if (!process.env.STRIPE_SECRET_KEY) {
    return json(500, { error: 'Server not configured: STRIPE_SECRET_KEY is missing.' });
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const items = Array.isArray(body.items) ? body.items : [];

    // Build line items from the server-side catalog (ignore any client prices).
    const origin = getOrigin(event);
    const line_items = [];
    let totalQty = 0;

    for (const it of items) {
      const product = CATALOG[it && it.id];
      const qty = Math.max(1, Math.min(99, parseInt(it && it.qty, 10) || 0));
      if (!product || qty < 1) continue;
      totalQty += qty;
      line_items.push({
        quantity: qty,
        price_data: {
          currency: CURRENCY,
          unit_amount: product.price,
          product_data: {
            name: product.name,
            images: origin && product.img ? [`${origin}/${product.img}`] : undefined,
          },
        },
      });
    }

    if (line_items.length === 0) {
      return json(400, { error: 'Your cart is empty.' });
    }

    const params = {
      ui_mode: 'embedded_page',
      mode: 'payment',
      line_items,
      // Collect a shipping address and let only OUR server set the shipping price.
      shipping_address_collection: { allowed_countries: ALLOWED_COUNTRIES },
      permissions: { update_shipping_details: 'server_only' },
      // Placeholder rate shown until the customer enters their address.
      shipping_options: [{
        shipping_rate_data: {
          display_name: 'Calculated from your address',
          type: 'fixed_amount',
          fixed_amount: { amount: 0, currency: CURRENCY },
        },
      }],
      phone_number_collection: { enabled: true },
      return_url: `${origin}/success.html?session_id={CHECKOUT_SESSION_ID}`,
    };

    // Multibuy discount — applied as a one-time percent-off coupon.
    const pct = discountPercent(totalQty);
    if (pct > 0) {
      const coupon = await stripe.coupons.create({
        percent_off: pct,
        duration: 'once',
        name: `Multibuy ${pct}% off`,
      });
      params.discounts = [{ coupon: coupon.id }];
    }

    const session = await stripe.checkout.sessions.create(params);

    return json(200, { clientSecret: session.client_secret });
  } catch (err) {
    console.error('create-checkout-session error:', err);
    return json(500, { error: err.message || 'Could not start checkout.' });
  }
};

function getOrigin(event) {
  const proto = (event.headers['x-forwarded-proto'] || 'https').split(',')[0];
  const host = event.headers.host || event.headers['x-forwarded-host'];
  return host ? `${proto}://${host}` : '';
}

function json(statusCode, payload) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  };
}
