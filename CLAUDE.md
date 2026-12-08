# CLAUDE.md

inci-check checks a photo of a cosmetic ingredient list against a user's personal allergen list. See [`README.md`](README.md) for setup and [`docs/decisions/`](docs/decisions/) for the reasoning behind the design.

## Layout

- `api/`: Rails API-only. `api/v1/admin` manages the catalog, `api/v1/app` is scoped to the logged-in user.
- `web/`: React, TypeScript, Vite, Tailwind. End-user app in `src/app/`, admin in `src/admin/`, shared components in `src/ui/`.
- `ocr/`: FastAPI service around Tesseract.

## Workflow

- One branch and one PR per change. Never commit or push to `main`; the maintainer reviews and merges.
- Every code change comes with tests.
- Tests and linters pass before a PR is opened. Follow `.github/PULL_REQUEST_TEMPLATE.md`.
- Non-obvious design decisions go in `docs/decisions/`. The README covers what the project is and how to run it.
- Deploy only when asked, following [`docs/deploy.md`](docs/deploy.md). The server is shared, so limit commands to the `inci-*` apps. Never print secrets.

## Checks (same as CI)

| Directory | Commands |
| --- | --- |
| `api/` | `bundle exec rubocop`, `bundle exec rspec` |
| `web/` | `npm run lint`, `npx tsc -b`, `npm test`, `npm run build` |
| `ocr/` | `ruff check .`, `ruff format --check .`, `pytest` |

## Product rules

- A false "safe" result is worse than no answer. Weigh every change to scanning or matching against that.
- Matching is deterministic and exact (ADR 1, ADR 8). No fuzzy matching and no model deciding what is safe. Handle known OCR misreads with explicit aliases.
- The allergen catalog is one flat list of any origin, with no categories. Add only names that can appear literally on an ingredient label (ADR 5).
- New UI uses the `src/ui/` components and design tokens (ADR 7).
- Text in the end-user app goes through i18n, in both `en.json` and `es.json` (ADR 13). The admin UI is English only.

## Pending work

[`docs/backlog.md`](docs/backlog.md) is the project's issue tracker. Record new ideas and known problems there, and remove an item in the PR that resolves it. Note that ADR 1's flagging of unreadable photos is not implemented yet.
