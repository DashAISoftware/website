# DashAI website

Source of https://www.dash-ai.com, the public DashAI website. It is a Next.js site exported as static files (`output: 'export'` in `next.config.mjs`). On every push to `main`, `.github/workflows/deploy.yml` builds it with `pnpm build` and publishes the `out/` folder to GitHub Pages.

How the partner institutions are pulled from the DashAI repository is described in [INSTITUTIONS_INTEGRATION.md](INSTITUTIONS_INTEGRATION.md).

## Local development

### Prerequisites

- Node.js 22.18 or newer. The deploy workflow builds with Node.js 20, which is enough to serve and build the site, but `pnpm test` runs the TypeScript files directly and needs 22.18 or newer.
- pnpm 10, pinned in `package.json`. `corepack enable` installs the right version.
- Internet access: the dev and build scripts download the institutions data first, and the download page reads the releases from the GitHub API.

### Serve the site

```sh
pnpm install
pnpm dev:local
```

The site runs at http://127.0.0.1:8080 and reloads when you edit a file. To use another port, pass it at the end: `pnpm dev:local --port 8081`.

`pnpm dev` still starts Next.js on its default port 3000, which is what `docker compose up` uses.

`pnpm dev:local`, `pnpm dev` and `pnpm build` refresh `lib/institutions-data.json` and the logos in `public/institutions/` from the DashAI repository, so these files can show up as changed in git. Commit them only when you mean to update that data.

Run the tests with `pnpm test`.

To check the static export the way GitHub Pages serves it:

```sh
pnpm build
python -m http.server 8080 --bind 127.0.0.1 --directory out
```

Pages are served with their `.html` extension there, for example http://127.0.0.1:8080/download.html.

### Download click tracking

The download buttons send `POST <tracker>/click/<button>`, and the home page and the navbar read the download total and the GitHub stars from `GET <tracker>/stats`. The tracker is the website-stats server. `lib/tracker.ts` picks its base URL from the host name the page is opened at:

| Page opened at | Tracker base URL |
| --- | --- |
| `localhost`, `127.0.0.1` or `[::1]` | `NEXT_PUBLIC_LOCAL_TRACKER_URL`, or `http://127.0.0.1:8787` when it is unset |
| Any other host, such as `www.dash-ai.com` | `NEXT_PUBLIC_TRACKER_URL`, set at build time by the deploy workflow from the repository variable of the same name. When it is unset, clicks are not sent and the totals show placeholder values. |

A local run therefore never sends clicks to the production server, even with a production build or with `NEXT_PUBLIC_TRACKER_URL` set on your machine, and the deployed site never sends them to a local address.

To send local clicks to a stats server on another port, create `.env.local` in the repository root (git ignores it):

```sh
NEXT_PUBLIC_LOCAL_TRACKER_URL=http://127.0.0.1:9000
```

Then restart `pnpm dev:local`. Next.js reads `NEXT_PUBLIC_*` variables when the dev server starts and when it builds. Delete the file to go back to the default.

Without a stats server running, the site still works: clicks fail silently, the totals show placeholder values, and the browser console shows a failed request to `http://127.0.0.1:8787/stats`.

### Run with the stats server locally

1. Start the website-stats server as its README describes. With its local `.env` it listens on http://127.0.0.1:8787 and accepts requests from http://127.0.0.1:8080 and http://localhost:8080.
2. In this repository, run `pnpm dev:local`. Nothing else needs to be set.
3. Open http://127.0.0.1:8080/download and click a download button. The browser also starts downloading the installer from GitHub; you can cancel it.
4. The stats server logs `"POST /click/windows HTTP/1.1" 200 OK` (or the button you clicked). Read the click back with `curl -H "Authorization: Bearer local-dev-token" http://127.0.0.1:8787/geo`. Within a minute the download total on the home page includes it after a reload.

If you serve the site on another port, add that origin to `ALLOWED_ORIGIN` in the stats server `.env` and restart it. Otherwise the click is still recorded, but the browser blocks the site from reading `/stats`.
