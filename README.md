# Express + Mongoose Production Boilerplate

A production-oriented Node.js API boilerplate using Express. MongoDB models and connection are provided by your **schema boilerplate** (`@applicationSchema/schemas`, `@application/schemas`). This repo focuses on HTTP layer, security, validation, and operational concerns.

## Prerequisites

Install your schema boilerplate package before running:

- `@applicationSchema/schemas` — exports `initMongo(host)` for database connection
- `@application/schemas` — exports Mongoose models (e.g. `user`)

## Quick start

```bash
cp .env.example .env
# Edit .env — set JWT_SECRET and MongoDB connection values

npm install
npm run start:local   # development with nodemon
npm start             # production
```

### Docker

```bash
cp .env.example .env
docker compose up --build
```

API base path: `/site`

## Environment variables

See [`.env.example`](.env.example) for all supported variables.

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGO_HOST` | Yes | MongoDB host (passed to schema `initMongo`) |
| `MONGO_PORT` | No | Default `27017` |
| `JWT_SECRET` | Yes | Min 16 characters |
| `JWT_EXPIRATION` | No | Default `24h` |
| `CORS_ORIGINS` | No | Comma-separated allowed origins |
| `PORT` | No | Default `4040` |

## API endpoints

### Public

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Liveness probe |
| GET | `/ready` | Readiness probe (includes DB ping) |
| POST | `/site/user/register` | Register a user |
| POST | `/site/user/login` | Login and receive JWT |
| POST | `/site/user/logout` | Logout (client-side token discard) |

### Protected (Bearer token)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/site/user-me` | Current user profile |
| GET | `/site/users` | List users (admin only) |
| GET | `/site/user/:userID` | Get user by ID |
| PUT | `/site/user/:userID` | Update user (owner or admin) |
| DELETE | `/site/user/:userID` | Delete user (owner or admin) |

## Project structure

```
├── config/           # App config and Express setup
├── middleware/       # Auth, validation helpers, error handling
├── server/
│   ├── user/         # Routes, controller, service, helper, validation
│   └── helpers/      # Shared utilities (APIError, etc.)
├── tests/            # Jest + Supertest (schema packages mocked)
├── utils/            # Logger
├── index.js          # Entry point: initMongo + graceful shutdown
└── index.route.js    # Route aggregator
```

## Architecture

Request flow:

```
Route → Controller → Service → Helper → @application/schemas
```

Database bootstrap (in `index.js`):

```
initMongo(MONGO_HOST)  ←  @applicationSchema/schemas
```

- **Routes**: HTTP mapping, validation, rate limits
- **Controllers**: Translate HTTP to service calls
- **Services**: Business rules, authorization, token creation
- **Helpers**: Thin data-access wrappers around schema models
- **Schema package**: Mongoose models, connection, indexes, password hashing

## Scripts

| Script | Description |
|--------|-------------|
| `npm start` | Run in production mode |
| `npm run start:local` | Run with nodemon |
| `npm test` | Run test suite |
| `npm run test:coverage` | Run tests with coverage |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |

## Production checklist

- Set a strong `JWT_SECRET` (32+ random characters)
- Configure MongoDB in your schema boilerplate; `MONGO_HOST` is passed to `initMongo`
- Set `CORS_ORIGINS` to explicit frontend URLs (never `*` with credentials)
- Set `TRUST_PROXY=true` when behind a load balancer
- Run behind HTTPS
- Use `/health` and `/ready` for orchestrator probes

## Upgrade notes (v1 → v2)

This release adds production middleware and restructures the user module while **keeping models and DB connection in the schema boilerplate**.

### Breaking changes

- `POST /site/user` moved to `POST /site/user/register`
- User creation now requires validation (min 8 char password, valid email)
- JWT must be sent via `Authorization: Bearer <token>` only (query/body token removed)
- Login response no longer includes password hash
- `GET /site/users` requires `admin` role

---

## Production upgrade rationale

This section documents **what changed** and **why**, for teams adopting or extending the boilerplate.

### 1. Schema boilerplate integration (unchanged ownership)

**Before:** Controllers called helpers directly; DB init in `index.js` via `initMongo`.

**After:** Same integration — `initMongo(config.mongo.host)` from `@applicationSchema/schemas`, models from `@application/schemas`. Added a **service layer** on top of the existing helper for business logic and authorization.

**Why:** Models and connection stay in your dedicated schema package. This API boilerplate only owns the HTTP and application layers.

### 2. Layered architecture (Service + Helper)

**Before:** Controllers called helpers that queried Mongoose via schema models.

**After:** `user.service.js` (business logic) + `user.helper.js` (schema model access).

**Why:** Separating concerns improves testability, keeps controllers thin, and scales as domains grow without duplicating schema ownership.

### 3. Configuration hardening

**Before:** Only `MONGO_HOST` validated; `JWT_SECRET` could be undefined.

**After:** Joi validates JWT, CORS, rate limits, body size, log level, and `MONGO_HOST` / `MONGO_PORT`.

**Why:** Fail fast at startup instead of at runtime in production.

### 4. Structured logging

**Before:** `console.log` only.

**After:** Pino + `pino-http` request logging with configurable levels and pretty output in development.

**Why:** Production systems need searchable, structured logs for debugging and observability pipelines (Datadog, CloudWatch, ELK).

### 5. Security middleware

**Before:** CORS `origin: '*'` with `credentials: true`, 50MB body limit, no helmet or rate limiting.

**After:** Helmet, explicit CORS origins, global + auth rate limits, 1MB default body limit, disabled `x-powered-by`.

**Why:** Reduces XSS, CSRF-related misconfiguration, brute-force login attempts, and DoS via oversized payloads.

### 6. Centralized error handling

**Before:** Global error handler commented out; inconsistent controller error paths.

**After:** `notFound`, `errorConverter` (validation + APIError), and `errorHandler` middleware; `asyncHandler` wrapper.

**Why:** Consistent JSON error responses, no double-send bugs, and safe message exposure in production.

### 7. Input validation

**Before:** `express-validation` installed but unused; manual checks in controllers.

**After:** Joi schemas in `user.validation.js` applied on routes.

**Why:** Validate at the edge; reject bad input before it reaches business logic or the database.

### 8. Authentication improvements

**Before:** Token accepted from query/body headers; mixed `config.jwtSecret` and `process.env.JWT_SECRET`; full user object returned on login.

**After:** Bearer header only; single config source; passwords never returned; JWT payload includes role for authorization.

**Why:** Fewer token leak vectors, consistent behavior, and foundation for RBAC.

### 9. Health checks and graceful shutdown

**Before:** None.

**After:** `/health` (process up), `/ready` (MongoDB ping via schema-initiated connection), SIGTERM/SIGINT handlers.

**Why:** Required for Kubernetes, ECS, and load balancers to route traffic safely during deploys and failures.

### 10. Testing and CI readiness

**Before:** Placeholder test script; no tests.

**After:** Jest + Supertest with mocked schema packages; health and auth flow coverage.

**Why:** Regression safety without requiring a live schema package in CI.

### 11. Container support

**Before:** `.dockerignore` only.

**After:** Multi-stage-friendly `Dockerfile`, `docker-compose.yml` with Mongo healthcheck, API healthcheck.

**Why:** Repeatable local and production deployments.

### 12. Dependency cleanup

**Removed:** Unused `axios`, npm `path` package, dead multer wiring.

**Upgraded:** Mongoose 8 (for readiness ping), Joi 17, jsonwebtoken 9.

**Why:** Smaller attack surface and modern APIs. Mongoose is a peer for `/ready` checks only; connection and models remain in the schema package.

---

## License

MIT
