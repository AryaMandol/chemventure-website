# ChemVenture / Green Paints Website

Single-page B2B powder coating website for ChemVenture India Private Limited. Built with a custom WordPress theme, native lead management and campaign-ready enquiry paths.

## Release status

**Version:** `1.0.0-rc.1` (CV-06 release candidate, December 2026)

| Stage | Status |
| --- | --- |
| CV-01 to CV-05F | Implemented and merged in the recorded baseline |
| CV-06 release candidate | Source changes and isolated checks completed; Local acceptance required |
| Production | Pending client contact/media approval, hosting and deployment verification |

The current WordPress theme is the maintained visual reference. `design-master/` is the historical CV-01 design, not the deployable site.

## Repository structure

```text
chemventure-website/
  design-master/                     Historical design reference
  docs/                              Setup, policies and release runbook
  tests/                             Isolated release checks
  wp-content/themes/chemventure/     Deployable custom theme
  .gitignore
  README.md
```

## Local development

Repository: `D:\Arya\chemventure-website`.

WordPress is installed in Local, separately from Git. The directory junction connects the repository theme to Local. See [Local setup](docs/CV-02-LOCAL-SETUP.md). Use a supported, patched PHP/WordPress version. Never commit the database, wp-config.php, uploads, secrets or lead exports.

## Site administration

Open **Appearance > Customize > ChemVenture Homepage** for hero and About copy, images, contact details, resources, Leads & Tracking and SEO & Privacy. Confirm the client-owned WhatsApp number explicitly; blank or invalid numbers hide WhatsApp links. Unconfigured resource items lead to the enquiry form. Publish both legal pages and assign Privacy Policy in Settings > Privacy.

Lead records and CSV export require the WordPress `manage_options` capability (normally administrators). Existing leads and Customizer settings are retained. Verify mail delivery separately from database lead storage.

## Tracking and privacy

GTM is disabled on non-production hosts unless a deliberate local test override is set. Optional measurement requires consent. Current-page UTM values may accompany an enquiry; advertising click IDs and session attribution require optional consent. Do not send form data, arbitrary query strings, or personal details to GA4 or Meta. See the [release runbook](docs/CV-06-RELEASE-CANDIDATE.md) and [policy documents](docs/PRIVACY-POLICY.md).

## QA and release

Run `php tests/release-leads-smoke.php`, lint theme PHP files, and check `node --check wp-content/themes/chemventure/assets/js/theme.js`. The smoke script uses stubs, not an actual WordPress database. Follow the [Local acceptance and production runbook](docs/CV-06-RELEASE-CANDIDATE.md) before releasing.

Use one feature branch and a GitHub web PR. Merge only after Local acceptance. Keep production credentials and configuration outside Git. A source-level audit is not a substitute for host-level security and production validation.
