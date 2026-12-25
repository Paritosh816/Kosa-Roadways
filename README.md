# Kosa Roadways site and content dashboard

This source package contains the Kosa Roadways Cloudflare Worker, public website, and protected content editor. The source starts from the locally available Kosa Worker project, and the About page has been brought up to date with the current live page checked on 25 December 2026. Production also has newer SEO, tracking, and image updates that must be reconciled before connecting production deployments.

## Architecture

- `worker.mjs` keeps the existing enquiry endpoint, Cloudflare Email Service binding, and rate limiter. It also serves authenticated dashboard APIs and applies published content values to marked page text.
- `site.mjs` renders the public pages, including the current About page.
- `public/admin.html` is the Kosa branded editor for the homepage hero, global navigation, header phone number, and footer.
- `cms-content.mjs` defines safe defaults and field size limits.
- The editor stores drafts and published content in the Cloudflare KV namespace `kosa-site-content`. **Save draft** does not change the public site. **Publish to website** makes a saved draft live.
- Cloudflare Access protects `https://kosaroadways.co.in/admin*`. Its Allow policy matches the owner email. The Worker verifies the Access JWT signature, issuer, expiry, and application audience before allowing content reads or writes.

## Cloudflare setup status

- Zero Trust Free is active. Team domain: `kosa-roadways.cloudflareaccess.com`.
- The self-hosted Access app `Kosa Roadways Content Dashboard` protects `kosaroadways.co.in/admin*` and has an owner-only Allow policy.
- The `kosa-site-content` KV namespace is created and its binding is present in `wrangler.jsonc`.
- The Access team domain and app audience are configured in `wrangler.jsonc`. These are identifiers, not secret credentials.
- The Worker production deployment has not been changed. Its current production source contains newer SEO, Search Console, GTM, and asset updates than this dashboard source. Reconcile those updates before any preview or production deploy so they are preserved.

## Local build and checks

With Node.js installed:

```powershell
node build.mjs
node --test tests/cms.test.mjs
```

Before deployment, verify public pages and enquiry delivery, then verify the Access login, draft saving, and publishing in a preview environment. Production requires separate explicit authorization.

## Git and deployment

The GitHub repository is `Paritosh816/Kosa-Roadways` and is public. It contains website source and public assets, not Access tokens or Worker secret values. Cloudflare does not currently have a Git deployment connected to the production Worker. Configure `node build.mjs` as the build command and `npx wrangler deploy` as the deploy command only after reconciling the newer production changes. Use branch previews for review and reserve production for changes the owner approves to go live.

