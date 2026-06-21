// ============================================================================
//  GET /.netlify/functions/session-status?session_id=cs_xxx
//  Used by success.html to confirm the order went through.
// ============================================================================
const Stripe = require('stripe');

const stripe = Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2026-05-27.dahlia',
});

exports.handler = async (event) => {
  try {
    const id = (event.queryStringParameters || {}).session_id;
    if (!id) return json(400, { error: 'Missing session_id' });

    const session = await stripe.checkout.sessions.retrieve(id);
    return json(200, {
      status: session.status,                 // open | complete | expired
      payment_status: session.payment_status, // paid | unpaid | no_payment_required
      email: session.customer_details && session.customer_details.email,
      amount_total: session.amount_total,
      currency: session.currency,
    });
  } catch (err) {
    console.error('session-status error:', err);
    return json(500, { error: err.message || 'Could not retrieve session.' });
  }
};

function json(statusCode, payload) {
  return {
    statusCode,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  };
}
