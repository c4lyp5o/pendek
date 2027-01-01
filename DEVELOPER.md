# Developing pendek

Bun and Elysia backend with Prisma on PostgreSQL, React + Vite frontend, each in its own package with its own lockfile.

## Set up

You need [Bun](https://bun.sh) and a PostgreSQL database for development.

1. Install the packages with `bun run install`.
2. Copy `.env.example` to `backend/.env`, then set `POSTGRES_URL` and `COOKIE_PASSWORD`.
3. Create the tables with `bun run db:migrate`.
4. Create the first account from `backend/`: `bun run create-superadmin admin 'a-strong-password'`.

## Commands

Run from the repo root.

| Task | Command |
| --- | --- |
| Install every package | `bun run install` |
| Run the dev servers (API on 5000, app on 3000) | `bun run dev` |
| Apply migrations | `bun run db:migrate` |
| Run the test suite | `bun run test` (needs `TEST_POSTGRES_URL`) |
| Lint with Biome | `bun run lint` |
| Apply Biome's safe fixes | `bun run lint:fix` |
| Build the frontend | `bun run build:client` |
| Start in production | `bun run start` |

To change the schema, edit `backend/prisma/schema.prisma`, run `bun run db:migration --name <change>` in `backend/`, and commit the new folder under `prisma/migrations/`. Never edit a migration that has shipped.

## Tests

`bun run test` runs `backend/tests/` with `bun:test`. The end-to-end tests migrate a database, write to it and start the real server on port 5129, so they need a throwaway one:

```bash
docker run -d --rm --name pendek-test-db -e POSTGRES_PASSWORD=postgres -p 127.0.0.1:55432:5432 postgres:17-alpine
```

```bash
TEST_POSTGRES_URL=postgresql://postgres:postgres@127.0.0.1:55432/postgres COOKIE_PASSWORD=only-for-tests-0123456789-0123456789 bun run test
```

They never use `POSTGRES_URL`, so the database in `backend/.env` is safe.

## Linting

[Biome](https://biomejs.dev) 2.6.12 is the only linter. It is pinned at the repo root, so run it from there: `bun run lint` checks, `bun run lint:fix` applies safe fixes. Configuration is `biome.json`; the formatter is off in the root config, so untouched files are never reformatted. CI runs the same command.

## Branches and releases

There are two long-lived branches:

| Branch | Role |
| --- | --- |
| `development` | Integration branch. Branch from it (`feat/…`, `fix/…`, `chore/…`) and open every PR against it. |
| `master` | Released code. Only `development` is merged into it, by PR. |

No other long-lived branches (`main`, `dev`, `staging`, …) are kept; delete feature branches once merged.

To release: bump the version in `package.json`, `backend/package.json` and `frontend/package.json`, move the `[Unreleased]` notes in `CHANGELOG.md` under `## [x.y.z] - YYYY-MM-DD`, then merge `development` into `master`. Every push to `master` runs `publish.yml`: `test.yml` first, then `ghcr.io/c4lyp5o/pendek:<version>`, `:latest` and `:sha-<commit>`. Tagging `vX.Y.Z` afterwards is optional: it checks the tag matches `package.json`, pushes `:<version>` and creates a GitHub Release from that version's changelog section. Every push to `development` publishes `ghcr.io/c4lyp5o/pendek:development` and `:sha-<commit>` after the tests, for trying unreleased changes in a separate container; it never touches `:latest` or a version tag.

Commits follow [Conventional Commits](https://www.conventionalcommits.org) (`fix(scope): …`) with a body that explains why. Add a `CHANGELOG.md` line under `[Unreleased]` for anything a user would notice. Every behaviour change needs a test; a bug fix needs one that fails without the fix.

## Docker

The image follows the ez standard Dockerfile: a Bun stage builds the frontend, then `oven/bun:1.4.5-alpine` runs the app as `bun` (uid 1000) with a `HEALTHCHECK` on `/api/session`. Keep the Bun version in step with `bun-version` in `.github/workflows/`. `test.yml` builds the image, boots it and waits for healthy; do the same locally (`docker build -t pendek .`, then `docker run`) after changing the Dockerfile.
