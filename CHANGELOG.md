# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed
- Password hashing, cookies and random codes use Bun's own functions instead of `bcryptjs`, `cookie` and `nanoid`. Existing passwords and sessions keep working.

## [2.2.0] - 2027-01-01

### Upgrading
- `TRUST_PROXY` became `TRUSTED_PROXIES`. Remove `TRUST_PROXY=true`: a proxy on the same Docker network or LAN is now trusted by default. `TRUST_PROXY=false` still turns forwarding headers off. For a proxy with a public address, set `TRUSTED_PROXIES` to it.
- The container runs as uid 1000 instead of root, and writes logs to `/data`.
- `compose.yml` left the repo. Keep your own copy, or start from `compose.example.yml`.

### Security
- An encoded `../` in a URL could read any file the server could read, without signing in. If pendek was reachable from the internet and its passwords were in such a file (`backend/.env` when run from source), change them. Passwords passed to the container as environment variables could not be read this way.
- The container no longer runs as root.

### Added
- Logs in `/data/logs/pendek.log`, and `DATA_DIR`.
- `compose.example.yml`, `DEVELOPER.md` and `AGENTS.md`.

### Changed
- Dependencies updated, including cookie 2, concurrently 10.
- The look shared by the ez apps, in light and dark.
- Fonts are part of the app instead of loaded from Google.
- Development images are also tagged `:sha-<commit>` instead of `:development-<commit>`.

### Fixed
- The page stayed blank on `development`: `react` and `react-dom` had different versions.
- Copying a link from its edit page left out `https://`.

### Removed
- The sign-up links, which led to a page that did not exist.

## [2.1.0] - 2026-11-02

### Security
- The rate limiter no longer trusts the client-controlled first `X-Forwarded-For` hop. Forwarded IPs are honoured only when `TRUST_PROXY=true`, and then only the last, proxy-appended entry. Previously, rotating the header bypassed login throttling.
- Link creation now caps the number of URLs, URL length and tag length (`MAX_URLS_PER_LINK`, `MAX_URL_LENGTH`, `MAX_TAG_LENGTH`).
- `DISABLE_AUTO_CREATE` and `HONEYPOT_FIELD` are now enforced on anonymous `/api/create`. They were previously defined but unused.
- Sessions are re-checked against the database on every authenticated request. A deleted user is logged out, and a demoted superadmin loses admin access immediately instead of after the cookie TTL (up to 7 days).

### Fixed
- The blocked-domain check matched substrings, so `microsoft.com`, `reddit.com` and others were rejected because they contain `t.co`. It now matches exact domains and their subdomains.
- The CSP blocked the Google Fonts stylesheet and font files, so the UI fell back to system fonts in production.
- Click counts are no longer lost when a batch write fails (failed increments are requeued) or when the container stops (final flush on SIGTERM/SIGINT).

### Added
- `bun run create-superadmin <user> <pass>` script to bootstrap the first account.
- CI workflow that runs backend tests (against PostgreSQL) and the frontend build on every push and pull request.
- `development` image tag published from the `development` branch.
- This changelog.

### Changed
- **Database:** the schema is now managed with versioned Prisma migrations (`prisma/migrations`, baseline `0_init`) and applied with `prisma migrate deploy` at container start, instead of `prisma db push`. On first start, databases created with the old `db push` are synced and baselined automatically, and existing data is kept. Back up the database before upgrading.
- Deployments behind a reverse proxy must set `TRUST_PROXY=true`, which `compose.yml` already does. Without it, all clients share the proxy's rate-limit bucket.
- Default branches are now `master` (release) and `development` (integration).
- README rewritten for the Bun/Elysia/Vite stack.
- Removed leftover Next.js config (`.eslintrc.json` and stale Next-era `.dockerignore` entries).
- Dependabot now tracks the Bun lockfiles and GitHub Actions.

## [2.0.0] - 2026-08

### Added
- Rewrite from Next.js to a Bun + Elysia + Prisma backend and a Vite React frontend.
- Superadmin role with user management. Public signup removed.
- In-process redirect cache, negative cache and buffered click counting.
- Security headers, constant-time login, rate limiting.
- All-in-one Docker image and GHCR publish workflow.

## [1.x]

- Original Next.js implementation.

[Unreleased]: https://github.com/c4lyp5o/pendek/compare/v2.2.0...development
[2.2.0]: https://github.com/c4lyp5o/pendek/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/c4lyp5o/pendek/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/c4lyp5o/pendek/releases/tag/v2.0.0
