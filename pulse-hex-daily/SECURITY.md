# Security

## Scope

This repo ships a **static** stats viewer and an optional Cloudflare Worker under `worker-src/`.

## Report

Open a private GitHub security advisory on [ihelpmaybe/pulse-hex-daily](https://github.com/ihelpmaybe/pulse-hex-daily), or contact the org via the hub.

## Practice

- Do not commit seeds, API tokens, or real `.env` values.
- Worker `ADMIN_TOKEN` is a Wrangler secret — never paste it into the static face.
- Offline `data/*.json` snapshots stay local (gitignored); do not force multi‑MB feeds into git.
- Dependency updates arrive as Dependabot PRs; review before merge (no automerge).
