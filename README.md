# OSH MFG — fashion test store

A small, responsive fashion storefront built with Astro and Cloudflare Workers.
Checkout uses Stripe-hosted Checkout in **test mode**. No real payments should be taken.

## 1. Requirements

- Node.js 20.3 or newer
- A Cloudflare account (for public deployment)
- A Stripe account with test mode enabled

## 2. Run locally

```bash
npm install
cp .dev.vars.example .dev.vars
```

Open `.dev.vars` and replace the placeholders:

- `STRIPE_SECRET_KEY`: your Stripe **test** secret key (`sk_test_...`)
- `SITE_PASSWORD`: the password shared with site visitors (not needed for localhost)
- `SESSION_SECRET`: a separate random value with at least 32 bytes of entropy (not needed for localhost; for example, generate one with `openssl rand -hex 32`)

Keep `.dev.vars` private; it is ignored by Git.

Then:

```bash
npm run dev:worker
```

This builds the site and starts the local Cloudflare Worker. Password authentication is bypassed on loopback addresses (`localhost`, `127.0.0.1`, and `::1`) in both local commands; deployed hosts still require the configured password. Open the local address Wrangler prints. Use `npm run dev:worker` for a full storefront preview, including public assets such as the splash images. `npm run dev` remains available for Astro hot-reload work, but does not serve the Cloudflare public asset binding in this setup.

### Font previews

The default site uses Univers Next. Append `?fonts=test` to the URL to preview National Park throughout. The preview choice follows internal links. Both previews use the same storefront code, so shared changes appear in both.

The checkout endpoint will create Stripe test Checkout Sessions. Use Stripe's test card:
- Card number: `4242 4242 4242 4242`
- Expiry: any future month/year
- CVC: any three digits
- Postal code: any valid value

Use only Stripe test keys and test card details while testing.

## 3. Deploy publicly to Cloudflare Workers

1. Create a GitHub repository and push this project.
2. Install dependencies locally and sign in to Cloudflare:

   ```bash
   npx wrangler login
   ```

3. Set all three secrets on the Worker (use your Stripe **test** secret key and a long random session secret):

   ```bash
   npx wrangler secret put STRIPE_SECRET_KEY
   npx wrangler secret put SITE_PASSWORD
   npx wrangler secret put SESSION_SECRET
   ```

   Enter each value when Wrangler prompts. `SITE_PASSWORD` is the shared site password. `SESSION_SECRET` must be a different random secret with at least 32 bytes of entropy; generate a value with `openssl rand -hex 32`.

4. Deploy the Worker:

   ```bash
   npm run deploy
   ```

Wrangler will print your `workers.dev` URL. Visitors are redirected to `/login` until they enter `SITE_PASSWORD`; successful logins last seven days. The Worker secret values are never included in the site bundle.

For automatic deployments on every Git push, connect the repository to Cloudflare Workers Builds in the Cloudflare dashboard. Use `npm run build` as the build command and `npx wrangler deploy` as the deploy command. Configure `STRIPE_SECRET_KEY`, `SITE_PASSWORD`, and `SESSION_SECRET` as Worker secrets in the dashboard.

## 4. Change the products

Edit `src/data/products.ts`. Product photography is currently loaded from the live OSH MFG Shopify CDN. Replace or download these assets if you want the test store to be independent of the production site.

Each product has:
- `id`: stable cart identifier
- `slug`: URL-safe product page path
- `name`, `category`, `price`, `description`, `details`
- `images`, `alt`, `sizes`, `soldOut`, `redLabel`

Prices are in USD and are sent to Stripe in cents by the server.

## Important security notes

- The browser sends product IDs, sizes and quantities only. The server looks up prices and valid sizes from the trusted product catalogue; it does not trust prices sent by the browser.
- The Stripe secret key belongs only in `.dev.vars` locally or Cloudflare Worker secrets when deployed.
- This starter creates Stripe Checkout Sessions but does not yet fulfil orders, manage inventory, calculate shipping, or send order emails.
- Before accepting real payments, add verified Stripe webhooks, fulfilment logic, shipping/tax rules, privacy/consumer-law pages, and switch to live Stripe keys only after testing.
