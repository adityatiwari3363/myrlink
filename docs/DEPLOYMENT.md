# Deployment and operations

## Vercel path

1. Confirm brand/legal identity, contact information, service area, verified product offerings, capacity/specifications and contractual support terms. Review policy drafts with the operator. Set mailbox retention and a monitored deletion/security contact.
2. Create separate development, protected preview and production environments. Keep preview password protection enabled at the host; robots is not access control. Use Node 24 and the committed lockfile. Store server credentials only in the environment secret manager.
3. Configure the HTTPS canonical domain in `NEXT_PUBLIC_SITE_URL`; set `SITE_ENV=production` only for production. Domain redirects and HTTP→HTTPS should be enforced at Vercel's domain layer. Application proxy additionally normalizes canonical origin, lowercase paths, trailing slashes and static legacy aliases with 301. Test through the real ingress; never infer trusted client IP from arbitrary forwarding headers.
4. Provision Resend sender verification, a receiving mailbox, SPF, DKIM and DMARC. Configure Turnstile hostname restrictions and contact action. Provision least-privilege Upstash REST credentials. Set a random rate-limit HMAC secret. On Vercel set `TRUSTED_PROXY=vercel`. The application validates the platform marker and overwritten address header. Test provider outages and exhausted rate limits using synthetic staging data.
5. Apply a host/WAF request-body cap of 12 KiB on `/api/contact` before forwarding to Node. Configure edge limits for all paths including `/api/health`; the route's distributed limits protect enquiry execution, not unlimited network traffic. Set bounded request timeouts and concurrency limits at the host. Restrict permitted methods as appropriate.
6. Verify nonce CSP in a production browser including configured Turnstile and analytics; cross-origin isolation and bot iframe behavior need real-provider review. Never cache HTML across users: HTML carries fresh nonces and sends private/no-store. Static assets remain cacheable. HSTS is production-only, one year with subdomains; add preload only after every relevant subdomain supports HTTPS.
7. Replace `public/.well-known/security.txt` example contact. Confirm all direct links and approved external invoicing host. No payment verification belongs to this marketing site.
8. Run CI and staging E2E, accessibility and Lighthouse checks. Run a full secret scan of source, build and Git history. Any exposed credential must be revoked and rotated; removal alone does not invalidate it.
9. Deploy only after user approval. Verify DNS, HTTPS, 301 behavior, real 404s, headers on HTML/API/assets, robots, sitemap, metadata, mail delivery and consent behavior. Submit sitemap to Search Console, monitor coverage and field Core Web Vitals.

## Operations

`GET /api/health` exposes only `{ status: 'ok' }`, no configuration. Configure external uptime monitoring and PII-scrubbed error monitoring through the host. Server errors log a fixed event code; infrastructure logs need a retention policy. No lead database exists; mailbox retention/deletion and provider controls still apply. Review dependencies weekly and the 30-category security plan quarterly and on any new feature. Monitor delivery errors, throttling, 404s and crawler reports.

Rollback by promoting the previous verified deployment and restoring its compatible environment configuration. This app has no database migrations to roll back. Keep provider credentials out of deployment artifacts and rotate them via the secret manager. A VPS deployment is not supplied: it needs a reviewed proxy/IP adapter, non-root process/container, TLS renewal, firewall, request limits and outbound controls before enabling forms.
