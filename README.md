# inci-check

Reading cosmetic ingredient labels is hard: tiny print, Latin names, and many synonyms for the same substance. inci-check lets you take a photo of an ingredient list and checks it against your personal list of allergens.

## How it works

- You take one or more photos of the ingredient list, and optical character recognition extracts the text.
- Each ingredient is matched against a catalog of INCI names and known synonyms. The match is exact and deterministic: the OCR only reads text, and no model decides what is safe.
- You choose which catalog allergens are yours, so it works for any allergy. The result flags the ones on your list.
- A scan says when it cannot be trusted: an unreadable photo, or no ingredient list found, is reported as such instead of as "no allergens". See [ADR 14](docs/decisions/0014-scan-quality.md).
- The app is available in English and Spanish and can be added to a phone's home screen.

## Screenshots

<table>
<tr><td align="center" valign="top"><a href="docs/images/home.png"><img src="docs/images/home.png" alt="Home: take a photo or choose one" width="150"></a><br><sub>Home: take a photo or choose one</sub></td><td align="center" valign="top"><a href="docs/images/scan.png"><img src="docs/images/scan.png" alt="Scanning three photos of a label" width="150"></a><br><sub>Scanning three photos of a label</sub></td><td align="center" valign="top"><a href="docs/images/result.png"><img src="docs/images/result.png" alt="Result: your allergens first" width="150"></a><br><sub>Result: your allergens first</sub></td><td align="center" valign="top"><a href="docs/images/allergens.png"><img src="docs/images/allergens.png" alt="My allergens" width="150"></a><br><sub>My allergens</sub></td><td align="center" valign="top"><a href="docs/images/allergens-search.png"><img src="docs/images/allergens-search.png" alt="Searching the catalog" width="150"></a><br><sub>Searching the catalog</sub></td></tr>
</table>

## Limitations

- OCR is Tesseract, a deliberate trade of accuracy for weight ([ADR 9](docs/decisions/0009-ocr-engine.md)). Rotated photos, curved labels and text on colored backgrounds are often not read.
- A partly read or cut-off ingredient list can still look like a good read.
- Known issues and ideas are in [`docs/backlog.md`](docs/backlog.md).

Design decisions and their rationale are tracked in [`docs/decisions/`](docs/decisions/).

## Why I built it

A family member has allergies to cosmetic ingredients that are very hard to spot on labels. This started as a personal tool.

## Stack

- **`api/`** — Ruby on Rails (API-only), RSpec, RuboCop
- **`web/`** — React + TypeScript (Vite), Vitest, oxlint
- **`ocr/`** — self-hosted OCR (Tesseract via FastAPI), runs in Docker — see [`ocr/README.md`](ocr/README.md) and [ADR 9](docs/decisions/0009-ocr-engine.md)

## Getting started

### API

```sh
cd api
cp .env.example .env
bundle install
bin/rails db:prepare
bin/rails db:seed # loads the allergen catalog, see ADR 5
bin/rails server
```

Runs at `http://localhost:3000`. Run tests with `bundle exec rspec` and lint with `bundle exec rubocop`. Env vars are loaded from `.env` (via `dotenv-rails`) in development/test.

The admin API (`/api/v1/admin/*`) requires a session token (`POST /api/v1/admin/session` to log in). Set `ADMIN_USERNAME`/`ADMIN_PASSWORD` in `.env` (see `.env.example`) before deploying — see [ADR 4](docs/decisions/0004-admin-session-tokens.md).

An admin UI lives at `/admin` in the web app (`/admin/login`, then `/admin/allergens`).

`POST /api/v1/app/scans` checks a label photo (1+ images) against the allergen catalog — see [ADR 10](docs/decisions/0010-scan-endpoint.md). It needs the OCR service running; set `OCR_SERVICE_URL` in `.env` if it's not at the default `http://localhost:8001`. Each match is flagged `in_my_list` against the user's own allergens, managed via `GET`/`POST`/`DELETE /api/v1/app/user_allergens` (catalog to pick from: `GET /api/v1/app/allergens`).

### Web

```sh
cd web
npm install
npm run dev
```

Runs at `http://localhost:5174`. Run tests with `npm test` and lint with `npm run lint`.

### OCR service

```sh
docker compose up ocr
```

Runs at `http://localhost:8001`. See [`ocr/README.md`](ocr/README.md) for the API and how to test it manually.

## Deploying

Deployed to Dokku as three separate apps (one per service) — see [`docs/deploy.md`](docs/deploy.md) for the commands and [ADR 11](docs/decisions/0011-dokku-deployment.md) for why.

## Working with Claude Code

This project is built with [Claude Code](https://claude.com/claude-code). [`CLAUDE.md`](CLAUDE.md) holds the working rules it follows, and every change goes through a reviewed pull request.

## Contributing

Every change goes on its own branch and PR (see `.github/PULL_REQUEST_TEMPLATE.md`). Tests and linters must pass before a PR is opened — CI runs both on every PR.
