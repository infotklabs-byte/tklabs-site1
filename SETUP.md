# TK Labs — Checkout Setup Guide

Your site now has real card checkout (Stripe) with automatic shipping pricing
by country. Follow these steps once to turn it on.

--------------------------------------------------------------------------
## What changed
--------------------------------------------------------------------------
- `netlify/functions/` — the secure backend (talks to Stripe). 3 functions:
  - create-checkout-session.js   (starts a payment)
  - calculate-shipping-options.js (works out shipping from the address)
  - session-status.js            (confirms the order on the thank-you page)
- `netlify/functions/lib/config.js` — **edit prices & shipping here**
- `success.html` — themed order-confirmation page
- `package.json`, `netlify.toml` — tell Netlify to install Stripe + build functions
- `index.html` — now has a "Pay securely by card" button wired to Stripe

--------------------------------------------------------------------------
## STEP 1 — Get your Stripe keys (test mode first)
--------------------------------------------------------------------------
1. Go to https://dashboard.stripe.com and make sure the **Test mode** toggle
   (top right) is ON.
2. Developers → API keys. You'll see:
   - Publishable key  -> starts with  pk_test_...
   - Secret key       -> starts with  sk_test_...   (click "Reveal")

--------------------------------------------------------------------------
## STEP 2 — Add your PUBLISHABLE key to the site
--------------------------------------------------------------------------
Open `index.html`, search for:  pk_test_REPLACE_WITH_YOUR_PUBLISHABLE_KEY
Replace it with your real pk_test_... key. (Publishable keys are safe to be
in the page.) Save.

NEVER put the secret key (sk_) in index.html. It goes in Netlify (Step 4).

--------------------------------------------------------------------------
## STEP 3 — Put the site on GitHub, then connect Netlify
--------------------------------------------------------------------------
(No command line needed.)
1. Create a free account at https://github.com if you don't have one.
2. Click the + (top right) → "New repository". Name it e.g. tklabs-site →
   Create repository.
3. On the new repo page click "uploading an existing file".
4. Drag in EVERYTHING from this folder (index.html, success.html, all images,
   package.json, netlify.toml, and the whole `netlify` folder). Commit.
5. Go to https://app.netlify.com → Add new site → Import an existing project →
   GitHub → pick your repo.
6. Build settings: leave Build command blank, Publish directory = `.`
   (a dot). Deploy.

From now on, editing a file on GitHub auto-redeploys the site.

--------------------------------------------------------------------------
## STEP 4 — Add your SECRET key to Netlify
--------------------------------------------------------------------------
1. Netlify → your site → Site configuration → Environment variables.
2. Add a variable:
      Key:    STRIPE_SECRET_KEY
      Value:  sk_test_...   (your test secret key)
3. Save, then Deploys → Trigger deploy → Deploy site (so it picks up the key).

--------------------------------------------------------------------------
## STEP 5 — Test it
--------------------------------------------------------------------------
Open your live site, add items, click "Pay securely by card".
Use Stripe's test card:  4242 4242 4242 4242 , any future expiry, any CVC,
any postcode. Try a Cyprus address, an EU address, and a non-EU address and
watch the shipping price change.

--------------------------------------------------------------------------
## STEP 6 — Go live (when ready)
--------------------------------------------------------------------------
1. In Stripe, flip Test mode OFF and grab your LIVE keys (pk_live / sk_live).
2. Put pk_live in index.html, and set STRIPE_SECRET_KEY = sk_live in Netlify.
3. Redeploy. You're live.

--------------------------------------------------------------------------
## EDIT YOUR PRICES & SHIPPING
--------------------------------------------------------------------------
Everything is in `netlify/functions/lib/config.js`:
- Product prices (in cents: 2490 = €24.90)
- Shipping prices per zone (domestic / EU-ACS / international-DHL)
- Which countries belong to which zone (move a country between the lists)
- Optional surcharge per extra vial

After editing, commit the change on GitHub and Netlify redeploys automatically.

--------------------------------------------------------------------------
## Make the Stripe checkout match your theme
--------------------------------------------------------------------------
The card form itself is styled in Stripe (not CSS). In the Stripe Dashboard:
Settings → Branding → set your brand colour (#29d4c5 teal or #9b5de5 purple),
accent colour, background, and upload your logo. That styles the checkout to
match. The page around it (header/back button) is already dark-themed.
