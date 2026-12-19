# suenot.com

Personal site of Eugen Soloviov: about, algotrading, projects, video and site
production, blog and contacts, in six languages (en, ru, zh, ko, ja, ar; Arabic
is right to left).

## Stack

- [Astro](https://astro.build) 5, static output, Tailwind CSS
- Fonts: Schibsted Grotesk, Inter Tight, JetBrains Mono (Fontsource)
- One Vercel Node function: `api/contributions.mjs` (collects GitHub and GitLab activity)
- One Cloudflare Worker: `worker/` (`suenot-activity`, the daily activity snapshot in Workers KV at `/api/activity`)
- Bun as the package manager and script runner

## Commands

```sh
bun install
bun run dev        # local site at http://localhost:4321 (the API is not served)
bun run build      # static build into dist/
bun run preview    # serve dist/
bun run test       # API and Worker tests
bun run deploy:activity   # deploy the Cloudflare Worker (wrangler OAuth login)
bun run resume     # rebuild the PDF resume
```

## Pages

- `/` and `/<locale>/`: home (hero, stats, code activity, about, featured projects, contact)
- `/algotrading/`, `/projects/`, `/production/`, `/blog/`
- `/profile.json`: machine-readable profile (schema in `public/profile.schema.json`)

## Docs

- [docs/contributions.md](docs/contributions.md): the activity API, the daily Cloudflare snapshot, tokens and caching
- [docs/motion.md](docs/motion.md): the motion layer and its rules, including the code activity loading equalizer

## Deploy

Vercel deploys every push to `master`. The Worker is deployed by hand with
`bun run deploy:activity`; it reports the same version at `/api/activity/version`.
The version is in `package.json`; the footer shows it and links to [CHANGELOG.md](CHANGELOG.md).
