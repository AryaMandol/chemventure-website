# CV-06 - Release candidate and production runbook

**Release:** 1.0.0-rc.1  
**Audit date:** 10 December 2026  
**Git baseline:** `main` at `75cd08f0106df307b4df49464776b81f0b9cce2d` (CV-05F merged). The reconstructed archive was checked against the main branch by file hashes. Footer and enquiry templates were older in main and are replaced by the intended, corrected versions. No GitHub repository mutation was performed.

## Changes

- Retains the existing site, anchor IDs, green industrial palette, five finishes and responsive image/text height rules. Shorter hero defaults; about section replaces duplicated capability claims with sourced vision/mission; cleaner support and benefit details; tighter mobile proof bar, footer alignment and short-viewport menu/consent panel.
- Explicit POST form with disabled submit before JS initialization, fresh uncached submission nonce endpoint, duplicate submission guard, stricter request/type/length validation, generic failure messages and email Reply-To safety. Public nonces are freshness checks, not authentication or bot protection. Rate limiting and honeypot remain defense-in-depth; deploy a WAF.
- Administrator-only lead reading/editing/export through `manage_options`. Existing lead records remain unchanged. CSV formula escaping extended. Query strings and fragments stripped from lead URLs, referrer path removed, advertising click IDs accepted only with submitted optional-consent indicator. This is not independent proof of consent; it is a client-provided preference field.
- Optional events do not enter the data layer before acceptance. Session attribution and click IDs gated by consent. Current-page UTM values still accompany submitted enquiries. Consent version 3, 180-day expiry and withdrawal reload. GTM stays disabled on non-production hosts by default. Browser/provider cookies already created are not guaranteed deleted by reload. Policies updated accordingly and require client approval.
- WhatsApp must be explicitly configured; blank/invalid values remove WhatsApp buttons without removing quote links. All buttons retain their own contextual prefilled message. Existing saved values remain; confirm they are client-owned.
- Release reminders in WP Admin, preview-domain noindex, fixed logo in Organization schema, fallback image captions corrected. Existing stock images remain illustrative until approved originals are uploaded.

## Apply on Local

1. Back up Local database and uploads separately from Git. Confirm clean working tree. `git fetch origin`, switch to `main`, and `git pull --ff-only origin main`. Inspect `git log -1 --oneline`. If main has changed since the recorded audit, review differences before overlaying.
2. Create `feature/cv-06-release-candidate`. Extract the ZIP to a temporary folder. Overlay the package at the repository root; do not delete or replace the Local WordPress installation or database. The junction will expose the changes immediately.
3. Open the Local site and WP Admin; set the theme's Customizer values and publish the policy pages. Verify the version in Appearance > Themes.
4. Run `php tests/release-leads-smoke.php` from the repository root using the PHP available in Local site shell (change directory first). It is an isolated test and cannot validate WordPress database integration.

## Client configuration gate

- [ ] Confirm legal entity name, sales phone, WhatsApp, email and current office/factory addresses. Set under Appearance > Customize > ChemVenture Homepage > Contact Details. Do not use a temporary number for production. If blank, WhatsApp is hidden.
- [ ] Review saved hero title/lead in Hero Content: prior overrides persist. Recommended title: Industrial powder coatings. Built to perform. Supporting copy: Epoxy, hybrid and polyester powder coatings for consistent finishes and reliable surface protection.
- [ ] Upload approved hero, coating process, laboratory and operations images in Media Library; select in Homepage Images. Use optimized WebP/JPEG, hero ~1600-1920px, supporting images ~1000-1400px, aim for ~150-350 KB each subject to quality. Avoid mislabeled stock photos. Current remote stock assets cannot be independently fetched or verified in this audit; do not depend on them for production. Check alt text and crop.
- [ ] Configure approved technical PDFs in Technical Resources or leave enquiry links active. Do not label unapproved technical data as final.
- [ ] Publish Privacy Policy and Cookie Policy, check both links and assign Privacy Policy under Settings > Privacy. Existing content is not overwritten automatically; ensure the shortcode blocks use `[chemventure_privacy_policy]` and `[chemventure_cookie_policy]`. Set client privacy contact and approve the revised policies, retention and processor terms. Do not claim regulatory certification.
- [ ] Set lead recipient email to client-owned mailbox. Confirm email is delivered, not merely saved in Leads. Delete test leads after sign-off.
- [ ] Set Site Title, Tagline, site icon and social share image (1200x630 preferred). Review title, description and social preview on actual domain.

## Local acceptance tests

| Test | Expected result |
| --- | --- |
| 1440, 1024, 768, 390 and 320px | No horizontal overflow; aligned split images/text on desktop; five finishes; header/footer buttons aligned |
| Mobile navigation | Menu usable by touch and keyboard; Escape closes; no inaccessible items on short viewport |
| WhatsApp configured/unconfigured | Correct section message and number; with blank number no WhatsApp links, quote still available |
| Product and resource clicks | Correct form selection; resource enquiry prefilled without overwriting typed requirements |
| Valid form / invalid input | One saved lead; invalid input shown; success only after server success; no URL contains enquiry fields |
| JavaScript disabled | Form cannot submit by default; no PII in URL; readable content/contact links |
| Private lead access | Administrator can manage/export; test Editor and Subscriber cannot list or access lead details |
| Policies | Both published URLs return 200, contain customized policy text and footer links |
| Consent | On default staging no GTM. For dedicated test container, set `define('CHEMVENTURE_ALLOW_TEST_TRACKING', true);` in local wp-config.php only. Reject = no GTM, no click IDs/session storage. Accept = GTM and consented events. Withdraw = reload without GTM and clear session attribution. Remove override after test. |
| UTM enquiry | `?utm_source=facebook&utm_medium=paid_social&utm_campaign=test#enquiry` stores three UTM fields even without optional tracking; query not stored in landing URL |
| Local Live Link | HTTPS/password protected, links and POST form work from separate device; noindex; no real leads or admin access exposed |

## Production infrastructure (not included in the theme)

Do not switch DNS before verified hosting access and rollback plan. Preserve existing DNS records (especially MX/TXT for email). Use a supported patched WordPress/PHP stack and minimal maintained plugins, named administrator accounts with MFA and least privilege. Set `DISALLOW_FILE_EDIT` in wp-config.php (theme also attempts to define it), disable production debugging and avoid logging request bodies/PII. Restrict file writes, SSH/database access, block direct origin bypass and executable uploads at server configuration. Do not use chmod 777.

For AWS, confirm the actual architecture and choose proportional controls: HTTPS with ACM where applicable, CloudFront + WAF managed protections and rate limiting for login and public AJAX, TLS at origin, restricted security groups, encrypted database/backups, tested restore, monitoring/alerts, and a staging backup. A public nonce endpoint is not anti-bot protection. If a proxy is used, enforce abuse controls at the trusted edge; do not trust arbitrary X-Forwarded-For headers. The existing transient IP rate limit is not atomic and can share an origin IP behind a proxy; confirm behavior in actual architecture. Consider Turnstile if abuse occurs. No strict CSP or HSTS is imposed by the theme; configure and test CSP (report-only first), HSTS after HTTPS verification, and appropriate security headers at server/CDN. Do not break Customizer, consent or admin AJAX.

Configure page/asset caching carefully: static assets can be long-cached with versioning, but admin, login, preview, authenticated pages, and AJAX POST/nonce endpoints must never be cached. CloudFront minimum TTL for dynamic/no-store behaviors must be zero. Verify compression and optimized image loading; measure Lighthouse on staging/production, not a Local Live Link. Restrict and periodically purge lead exports, agree retention/deletion with client, and review backup retention. SMTP with SPF/DKIM/DMARC where applicable; test external delivery and failure behavior. Keep secrets out of the public repository and rotate any credentials previously committed.

## Analytics launch

Use client-owned Google/Meta accounts with MFA. Keep tracking disabled until client approval. Configure GA4 and Meta through GTM only; don't install duplicate tags/plugins. For GA4 mark successful `form_submit` as the key event (or map it to `generate_lead`), not clicks. WhatsApp clicks are intent, not confirmed conversations. Configure page_location without arbitrary query strings, do not send form values, click IDs or personal data outside approved measurement settings, and audit GTM auto-events/variables for PII. Use proper consent requirements for all tags; a theme gate cannot guarantee a third-party container's future configuration. Check Tag Assistant and browser network, reject/accept/withdraw behavior, and real campaign test before enabling. Set Search Console after DNS access; enable indexing only on the final domain with WP environment `production` and search visibility enabled.

## Verified versus not verified

- PHP syntax: all theme PHP files; JavaScript syntax; theme.json; ZIP integrity.
- 19 isolated PHP checks using stubs: methods, array/oversize/invalid fields, nonce, honeypot, lead capability, click ID gating, query stripping and CSV cell escaping.
- PHP template rendering with mocked WordPress APIs: HTML structure, one H1, unique IDs, POST method, initially disabled form submit, 10 configured WhatsApp links, 0 when blank, 3 product links in both states.
- Chromium navigation was blocked by the environment; actual desktop/mobile screenshots, real WordPress integration, SMTP, external stock images, plugin vulnerabilities, Lighthouse, tracking network behavior and hosting penetration/security testing are NOT verified here. Local and production acceptance gates remain mandatory.

## Git closeout

Use GitHub web PR from `feature/cv-06-release-candidate` to `main`. Suggested commit: `fix: prepare Green Paints website release candidate`. Suggested PR title: `CV-06: Final website release candidate`. Mark each Local test as verified only after running it. Merge after acceptance; `git switch main`, `git pull --ff-only origin main`, verify Local again. Tag `v1.0.0` only after production deployment and verification, not before. Maintain database/media backup for rollback; code-only rollback cannot undo settings/data changes.
