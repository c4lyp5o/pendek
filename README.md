# pendek

A small self-hosted URL shortener. *Pendek* is Malay for "short".

## What it does

- Makes short links from the start page, without an account. You can turn that off.
- Gives each account its own links, with custom codes of 4 to 25 letters and numbers.
- Shows a QR code and a click count for every link.
- Holds several tagged URLs under one code. Opening such a code returns the list as JSON.
- Lets a superadmin create accounts, set roles and reset passwords. There is no public sign-up.

## Run with Docker Compose

You need a PostgreSQL database that the container can reach.

1. Copy the example files:

   ```bash
   cp compose.example.yml compose.yml && cp .env.example .env
   ```

2. Make a session key:

   ```bash
   openssl rand -hex 32
   ```

3. In `.env`, set `COOKIE_PASSWORD` to that key, `POSTGRES_URL` to your database and `BASE_URL` to the address people will use.

4. Start it. pendek creates its tables on the first start:

   ```bash
   docker compose up -d
   ```

5. Create your account:

   ```bash
   docker compose exec pendek bun scripts/create-superadmin.js admin 'a-strong-password'
   ```

You should see pendek at http://localhost:5000. Your links live in PostgreSQL, so back that database up. `./pendek-data` only holds logs.

## Configuration

| Variable | Default | What it does |
| --- | --- | --- |
| `POSTGRES_URL` | required | PostgreSQL connection string |
| `COOKIE_PASSWORD` | required | Encrypts sessions; at least 32 characters |
| `BASE_URL` | `http://localhost:5000` | The address used in short links |
| `ALLOWED_HOSTS` | not set | More hosts that may appear in short links, separated by commas |
| `DISABLE_AUTO_CREATE` | `false` | `true` turns off links made without an account |
| `TRUSTED_PROXIES` | `private` | Which proxies may say who the client is |
| `PORT` / `HOST` | `5000` / `0.0.0.0` | Where pendek listens |
| `DATA_DIR` | `/data` in the image, `./data` from source | Holds `logs/` |
| `MAX_URLS_PER_LINK` | `10` | URLs under one code |
| `MAX_URL_LENGTH` / `MAX_TAG_LENGTH` | `2048` / `50` | Longest URL and tag |
| `CODE_ALPHABET` / `CODE_LENGTH` | `23456789abcdefghijkmnpqrstuvwxyz` / `6` | How generated codes look |
| `COOKIE_NAME` / `COOKIE_TTL` | `pendek_session` / `604800` | Session cookie name and lifetime in seconds |
| `LOGOUT_TIME` | not set | Signs people out this many seconds after they signed in |
| `HONEYPOT_FIELD` | `company` | A hidden field; a request that fills it in is refused |

## Run behind a reverse proxy

pendek works behind any reverse proxy (Traefik, Caddy, nginx, a cloud load balancer) or none. Point the proxy at port 5000 of the container.

- **HTTPS**: signing in needs it. The session cookie is only sent over HTTPS, except on `localhost`.
- **Client IP**: nothing to set for a proxy on the same Docker network or LAN. pendek reads `X-Forwarded-For` from private and loopback peers (`TRUSTED_PROXIES=private`, the default). For a proxy elsewhere, set `TRUSTED_PROXIES` to its address or subnet; `none` turns forwarding headers off.
- **Close the port**: with a proxy in front, don't publish port 5000 to the network. Remove `ports:` or bind it to `127.0.0.1`. Otherwise someone can reach pendek around the proxy and choose their own IP.

## Development

Setup, commands, tests and releases are in [DEVELOPER.md](DEVELOPER.md). Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE)
