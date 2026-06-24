# Contributing

## Adding a new API module

Follow the existing user module pattern:

```
server/<module>/
  <module>.routes.js      # HTTP routes + validation
  <module>.controller.js  # Request/response only
  <module>.service.js     # Business logic and authorization
  <module>.helper.js      # Data access via @applicationSchema/schemas
  <module>.validation.js  # Joi schemas
```

Wire routes in `index.route.js` under `/site/v1`.

## Schema boilerplate

Models and DB connection live in `../Boilerplate-application-schema` (`@applicationSchema/schemas`).

Before running locally:

1. Ensure the schema repo is a sibling folder (or update the `file:` path in `package.json`)
2. Run `npm install` to link the schema package
3. Add new models to the schema `index.js` exports, then import them in helpers here

## Response format

All API routes must use helpers from `utils/response.js`. See README for the envelope shape.

## Secrets management

**Local development with `.env`**
```bash
cp .env.example .env
npm run start:local
```

**Doppler (optional)**
```bash
doppler run -- npm run start:local
```

## Before opening a PR

```bash
npm run lint
npm test
```

Pre-commit hooks run lint-staged automatically via Husky.

## Planned modules (not yet implemented)

These require schema support first:

- Password reset flow (`User.findByEmailForPassReset` in schema)
- Email verification (verification token + email provider)

Add corresponding schema support first, then implement service/routes here.
