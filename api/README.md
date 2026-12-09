# API

Rails API-only backend. See the [root README](../README.md) for setup.

```sh
bundle install
bin/rails db:prepare
bin/rails db:seed   # allergen catalog, see ADR 5
bin/rails server    # http://localhost:3000
bundle exec rspec
bundle exec rubocop
```

Configuration is read from `.env` in development and test (copy `.env.example`).

## Endpoints

- `api/v1/app`: end-user endpoints. Sign up (`POST users`), log in (`POST session`), `GET user`, the allergen catalog (`GET allergens`), the user's own list (`user_allergens`), and `POST scans` to check label photos ([ADR 10](../docs/decisions/0010-scan-endpoint.md), [ADR 14](../docs/decisions/0014-scan-quality.md)).
- `api/v1/admin`: manage the allergen catalog and its aliases. Needs an admin session ([ADR 4](../docs/decisions/0004-admin-session-tokens.md)).
- `GET /up`: health check.

Matching lives in `app/services/allergen_matcher.rb` ([ADR 8](../docs/decisions/0008-allergen-matcher.md)).
