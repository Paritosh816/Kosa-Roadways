# Kosa Roadways site and content dashboard

This source package contains the Kosa Roadways Cloudflare Worker, public website, and a protected content editor. The source starts from the locally available Kosa Worker project, and the About page has been brought up to date with the current live page checked on 25 December 2026. The production Worker still has newer dashboard edits than the local source; review those differences before connecting production deployments.

## Architecture

- `worker.mjs` keeps the existing enquiry endpoint, Cloudflare Email Service binding, and rate limiter. It also serves authenticated dashboard APIs and applies published content values to marked page text.
- `site.mjs` renders the public pages, including the current About page.
- `public/admin.html` is the Kosa branded editor for the homepage hero, global navigation, header phone number, and footer.
- `cms-content.mjs` defines safe defaults and field size limits.
- The editor stores drafts and published content in Cloudflare KV. **Save draft** does not change the public site. **Publish to website** makes a saved draft live.
- Cloudflare Access must protect `https://kosaroadways.co.in/admin*`. The Worker verifies the Access JWT signature, issuer, expiry, and application audience before allowing content reads or writes.

## Local build and checks

With Node.js installed:

```powershell
node build.mjs
node --test tests/cms.test.mjs
```

## One-time Cloudflare setup

1. Create a KV namespace for the site content and replace `REPLACE_WITH_CMS_CONTENT_KV_NAMESPACE_ID` in `wrangler.jsonc` with its namespace ID.
2. Create a Cloudflare Access self-hosted application for `kosaroadways.co.in/admin*`. Use an allow policy for the site owner’s email and the email one-time PIN identity provider.
3. Put the Access team domain and the new application’s audience tag in `CF_ACCESS_TEAM_DOMAIN` and `CF_ACCESS_AUD` in `wrangler.jsonc`.
4. Keep the existing `ENQUIRY_EMAIL` and `ENQUIRY_LIMIT` bindings. Do not add their values to Git.
5. Build the generated pages with `node build.mjs`, then deploy a preview and verify public pages, enquiries, the Access login, draft saving, and publishing.

The Access application and KV namespace have not been created yet. The placeholders deliberately prevent an unconfigured dashboard from being deployed as a working editor.

## Git and deployment

The GitHub repository is `Paritosh816/Kosa-Roadways`. Cloudflare does not currently have a Git deployment connected to the production Worker. Connect it only after the source review and one-time Access/KV setup. Configure `node build.mjs` as the build command and `npx wrangler deploy` as the deploy command. Use branch previews for review and reserve the production branch for changes the owner approves to go live.

No credentials, Access tokens, KV IDs, or Worker secret values belong in this repository.

