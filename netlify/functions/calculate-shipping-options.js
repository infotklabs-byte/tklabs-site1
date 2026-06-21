// ============================================================================
//  POST /.netlify/functions/calculate-shipping-options
//  Called by Stripe Checkout when the customer enters their shipping address.
//  We pick the zone (Cyprus / EU-ACS / International-DHL), set the price,
//  and write it back onto the Checkout Session.
// ============================================================================
const Stripe = require('stripe');
const {
  SHIPPING, PER_EXTRA_ITEM, zoneForCountry, CURRENCY,
} = require('./lib/config');

const stripe = Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2026-05-27.dahlia',
});

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return json(405, { type: 'error', message: 'Method not allowed' });
  }

  try {
    const body = JSON.parse(event.body || '{}');
    const sessionId = body.checkout_session_id;
    const shippingDetails = body.shipping_details || {};
    const address = shippingDetails.address || {};
    const country = address.country;

    if (!sessionId) {
      return json(400, { type: 'error', message: 'Missing session id.' });
    }

    const zone = zoneForCountry(country);
    if (!zone) {
      return json(200, {
        type: 'error',
        message: "Sorry, we can't ship to that country yet. Please choose another address.",
      });
    }

    // Count total vials (for optional per-extra-item surcharge).
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['line_items'],
    });
    let totalQty = 0;
    (session.line_items && session.line_items.data || []).forEach((li) => {
      totalQty += li.quantity || 0;
    });
    const extras = Math.max(0, totalQty - 1);

    const rate = SHIPPING[zone];
    const amount = rate.amount + extras * PER_EXTRA_ITEM;

    const shipping_options = [{
      shipping_rate_data: {
        display_name: rate.label,
        type: 'fixed_amount',
        fixed_amount: { amount, currency: CURRENCY },
        delivery_estimate: {
          minimum: { unit: 'business_day', value: rate.minDays },
          maximum: { unit: 'business_day', value: rate.maxDays },
        },
      },
    }];

    // Persist the address + the new shipping option onto the session.
    await stripe.checkout.sessions.update(sessionId, {
      collected_information: {
        shipping_details: {
          name: shippingDetails.name,
          address: {
            line1: address.line1,
            line2: address.line2 || undefined,
            city: address.city,
            state: address.state || undefined,
            postal_code: address.postal_code,
            country: address.country,
          },
        },
      },
      shipping_options,
    });

    return json(200, { type: 'object', value: { succeeded: true } });
  } catch (err) {
    console.error('calculate-shipping-options error:', err);
    return json(200, { type: 'error', message: 'Could not calculate shipping. Please try again.' });
  }
};

function json(statusCode, payload) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  };
}
