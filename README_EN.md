# Sub2API quota (dsh-sub2api-quota)

English | [中文](README.md)

An independent DeepSeek Harness plugin that puts a **liquid quota ball** in the
bottom-right corner of the window and shows how much of your Sub2API quota is
left (the 5h window first, then a 1d window). Hover the ball for a card with the
5h, 1d, 7d, and 1m windows, their remaining percentages, and real reset
countdowns.

- Author: LingBrian
- License: MIT
- Targets: DeepSeek Harness Desktop (Windows 11 first) and DSH Web
- Does not modify DSH or Sub2API, and deploys no extra service

![Floating ball and hover card](docs/preview.svg)

## What it does

The plugin makes exactly one request, to the endpoint you configure:

```
GET {baseURL}/v1/usage
Authorization: Bearer {apiKey}
```

It normalizes both Sub2API response modes (`quota_limited` and `unrestricted`)
into one internal `QuotaWindow` model:

| Window | Source | Notes |
| --- | --- | --- |
| `5h` / `1d` / `7d` | API-key rate limits | Rolling windows; a countdown appears only when the endpoint sends `reset_at` |
| `1d` / `7d` / `1m` | User subscription | Daily / weekly / monthly limits; `1m` is the subscription month, **not** a rolling 30 days |
| `total` | API-key total quota or wallet balance | A wallet balance carries no limit, so only the balance is shown |

Rules the implementation follows:

- The **ball and the card both show remaining percent**, and the liquid fills to
  the remaining share, so the number and the level always agree.
- Used percent = `used / limit × 100`, remaining percent =
  `remaining / limit × 100`; the UI clamps only for display and keeps the raw
  numbers for diagnostics.
- A window the endpoint does not report renders **N/A** — never a fake 0 % or 100 %.
- The ball reads short windows only: the 5h key window first, then a 1d window
  (the key's daily limit outranks the subscription's daily limit). It is tagged
  inside the ball (`1d`), and it **never** falls back to 7d or 1m — those live in
  the card. Choose "5h key window only" in the settings to pin it strictly (a
  missing 5h window then shows a gray N/A).
- The liquid color still follows the **used** percentage band (green under 60 %,
  yellow from 60 %, red from 85 %), so green always means "plenty left".
- When the endpoint provides no reset instant, the countdown is **hidden**; it is
  never derived from a window start.
- When API-key windows and subscription windows both exist, every row is labeled
  with its source and the card says so; two dimensions are never blended silently.
- The plugin reports **Sub2API's own quota**, not an upstream provider's quota
  (for example OpenCode Go).
- A failed request keeps the last successful snapshot and marks it stale. A
  failure never rewrites quota to 0 or 100.

## Install

### 1. Local directory through Plugin Manager

1. Open **Plugins** in DSH;
2. Choose **Add plugin** and point it at this repository directory (the folder
   containing `package.json`);
3. Enable it and open a new session; the ball appears in the bottom-right corner.

### 2. From npm (recommended)

```bash
dsh plugin --profile desktop add dsh-sub2api-quota
# Web profile: dsh plugin --profile web add dsh-sub2api-quota
```

Package page: <https://www.npmjs.com/package/dsh-sub2api-quota>. You can also
enter the package name `dsh-sub2api-quota` in Plugin Manager → Add plugin.

### 3. GitHub URL

In a Web CLI that supports `dsh plugin add`:

```bash
dsh plugin --profile web add https://github.com/LingBrian/dsh-sub2api-quota
```

The repository commits its build output (`lib/index.js`, `lib/client.js`), so a
Git install loads without an extra build step.

### 4. Packed tarball

```bash
npm pack            # produces dsh-sub2api-quota-<version>.tgz
dsh plugin --profile web add ./dsh-sub2api-quota-<version>.tgz
```

## Configure

Open **Settings → Sub2API quota**. The page has four blocks:

1. **Display and behaviour** — show the ball, liquid animation, show amounts,
   show reset countdowns, auto-refresh interval (15–3600 s, default 60), ball
   size (24–64 px, default 36), reset ball position.
2. **Quota dimension** — preferred source (auto / API key only / subscription
   only), which window the ball reads (default "auto": the 5h key window first,
   then a 1d window, tagged in the ball; it never falls back to 7d or 1m; or the
   strict 5h window with a gray N/A when absent), UI language, simulated data.
3. **Endpoints** — display name, base URL, credential reference, API key, and a
   connection test.
4. **Diagnostics** — last request state, last success time, configuration
   warnings, plugin version.

### Base URL forms

Every accepted form normalizes to the same endpoint, with no `/v1/v1/usage`:

| Input | Request made |
| --- | --- |
| `https://example.com` | `https://example.com/v1/usage` |
| `https://example.com/` | same |
| `https://example.com/v1` | same |
| `https://example.com/v1/usage` | same |
| `https://example.com/sub2api` | `https://example.com/sub2api/v1/usage` |
| `https://example.com/sub2api/v1/` | same |

A reverse-proxy prefix is preserved, query and fragment are dropped, and only
`http` and `https` are accepted.

### Where the API key lives

- The key is written to the **DSH credential provider** (by default
  `$DSH_HOME/.credentials.yaml`, reference name `SUB2API_API_KEY`) and resolved
  by the Host before each request.
- The key is **never** placed in client JavaScript, localStorage, the plugin
  configuration, logs, test fixtures, or this repository. The settings page shows
  only "stored / source / masked preview".
- You can reuse an environment variable instead: point the credential reference at
  an existing variable name (for example `SUB2API_API_KEY`) and export it before
  starting DSH — no key ever needs to be written by the plugin.

## Ball and hover card

- Default placement: bottom-right, 20 px from the right edge and 24 px from the
  bottom; default diameter 36 px.
- A real circular liquid gauge: SVG `clipPath` plus a liquid body that grows from
  the bottom, not a ring progress bar. **The liquid height is the remaining
  share**, and so is the number in the middle (5h window first, then 1d, tagged
  `5h`/`1d`).
- The color is the health signal and follows the **used** percentage: below 60 %
  green `#22C55E`, 60–85 % yellow `#EAB308`, 85 % and above red `#EF4444`,
  unknown gray.
- A slow wave animates the surface, level changes transition over about 300 ms,
  `prefers-reduced-motion` is respected, and animation can be switched off in the
  settings page.
- Drag to move; the position is saved on release and restored after a restart.
  The ball is kept inside the window on resize. Arrow keys nudge it (Shift for a
  bigger step), `Enter`/`Space` pins the card, `Esc` closes it.
- The card is 262 px wide and flips above or below the ball to stay on screen.

## Refresh and failures

- One request immediately after load, then auto refresh at the configured
  interval (the Host re-evaluates every 5 seconds whether it is due).
- Manual refresh shares the same cache and joins the same in-flight request.
- Default timeout 10 s; `429` honours `Retry-After` first, other transient errors
  use capped exponential backoff (from 2 s, capped at 60 s).
- 401 / 403 / 404 / invalid JSON / unexpected shape all produce explicit states
  and keep the previous successful snapshot, marked stale.

## Security model

- The Host registers a dedicated Connection RPC channel, `/sub2api-quota`, which
  goes through DSH's Host/Origin fence and browser authentication. The client can
  only call fixed endpoints and **cannot pass a URL**, so the plugin is not an open
  proxy.
- `Authorization` is sent only to the configured endpoint, and redirects are
  **not followed** (so a key cannot be replayed to another origin).
- No CORS or TLS verification is disabled, no Electron private IPC is used, and no
  internal credential file is read.
- The browser half never holds the key: no `usage` payload contains a credential.

### How the channel is carried

The Host registers the `/sub2api-quota` prefix route on `webServer` and calls
`connection.requestRejection()` first on every request, so DSH's Host/Origin fence
and browser-session check run before anything is parsed. Only then is the
`client-request` envelope (`{ type, rpcId, method, payload }`) decoded and answered
with a `server-response`. Bodies are capped at 64 KiB, and a non-`POST`, a non-JSON
content type, or a method that disagrees with the path is refused.

This release does **not** call `connection.rpc.handle()`: its route registration
reads `webServer` through the service's shadow context, which throws
`cannot get property "webServer" without inject` from a plugin consumer context (no
bundled DSH package uses that path in this version). Registering the route directly
plus `requestRejection()` keeps the same wire format and the same authorization
fence — see [`src/host/rpc-http.ts`](src/host/rpc-http.ts).

## Development

```bash
pnpm install          # dev dependencies: esbuild, typescript, react (tests only)
pnpm run build        # emits lib/index.js and lib/client.js
pnpm run typecheck    # tsc --noEmit
pnpm test             # node --test (Host, shared logic, client bundle)
pnpm run check        # build + typecheck + test + packaging gate
pnpm run pack         # writes .artifacts/*.tgz
```

Layout:

```
src/host/       Host entry, config, credentials, HTTP, cache/backoff, RPC
src/client/     Ball, hover card, quick settings, settings page, styles
src/shared/     URL normalization, usage parsing, formatting, types, mock data
tests/          Unit tests plus the client-bundle integration test
docs/           Detail image and documents
```

### Simulated data

Set "Simulated data" to 0 % / 25 % / 50 % / 75 % / 100 % in the settings page to
check the liquid level without a real account. It is off by default, and while it
is on both the ball and the card show a **SIMULATED** badge.

## Known limitations

- Version 1 shows the **active** configuration only. Several endpoints can be
  stored, but they are not displayed at the same time.
- Sub2API does not send subscription reset instants (only `weekly_window_start`),
  so subscription rows show no countdown; only API-key `reset_at` values do.
- Wallet mode has no limit, so it has no percentage; without a 5h or 1d window the
  ball stays neutral (N/A).
- Nothing is cached to disk: after a DSH restart the plugin needs one successful
  request before it shows data.

## License

[MIT](LICENSE). Third-party notices: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
