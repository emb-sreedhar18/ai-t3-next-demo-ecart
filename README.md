# Next E-Cart

A full-stack e-commerce demo built with Next.js 16, React 19, TypeScript, Express 5, and MongoDB.

The application includes a responsive storefront, a persistent shopping bag, validated guest checkout, server-authoritative pricing, a demo login, and demo user management. Automated coverage uses Jest, React Testing Library, Supertest, Vitest, and MongoDB.

> [!IMPORTANT]
> This is a demo, not a production storefront. It does not collect payments or reserve inventory, and it does not include tax, fulfillment, customer accounts, or real authentication. Use sample checkout information.

## UI theme

The interface uses a saffron-and-blue Tailwind theme with neutral slate surfaces. The palette is defined once in `src/app/globals.css`; use the `saffron-*`, `blue-*`, and `slate-*` utility tokens instead of raw colors.

- Blue is used for primary actions, links, headings, and focus accents.
- Saffron is used for highlights, accents, and secondary calls to action.
- The login card uses a saffron top border and a blue primary button.
- Layouts are mobile-first and include dark-mode variants and visible keyboard focus states.

## Application routes

| Route | Description |
| --- | --- |
| `/` | Storefront, search, category filters, sorting, product details, bag, and checkout |
| `/login` | Demo sign-in screen using the saffron-and-blue login card |
| `/dashboard` | Protected demo dashboard |
| `/dashboard/users` | Demo user list |
| `/dashboard/users/add` | Add a demo user |
| `/dashboard/users/[id]/edit` | Edit a demo user |

The mock account is `admin` / `admin`. Its session is stored in `sessionStorage`; it is separate from shop checkout and is not suitable for production authentication.

## Features

- Eight illustrated products with category filters, search, sorting, and product details.
- Shopping bag persisted in local storage with quantity limits and cross-tab synchronization warnings.
- Guest checkout with contact and shipping validation.
- Server-authoritative prices stored in integer USD cents.
- `$5.00` shipping, or free shipping for a subtotal of `$100.00` or more.
- Loading, empty, network failure, storage failure, and checkout error states.
- Idempotent checkout retries for uncertain or repeated submissions.
- MongoDB-backed products and order confirmations.
- No public order-listing endpoint for customer data.

## Prerequisites

- Node.js 22.12 or later
- npm
- MongoDB 8 running locally or a MongoDB Atlas connection string

## Local setup

```powershell
npm ci
Copy-Item .env.example .env
# Edit .env if needed, then:
npm run seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Use `admin` / `admin` to open the demo dashboard at [http://localhost:3000/login](http://localhost:3000/login).

- Next.js runs on port `3000`.
- Express runs on `127.0.0.1:4000` by default.
- The storefront communicates with Express through same-origin Next.js rewrites.
- The seed command adds missing sample products without changing existing products or orders.

## Quick verification

After the development or production services start, verify the app with:

```powershell
Invoke-WebRequest -UseBasicParsing http://localhost:3000/login
Invoke-WebRequest -UseBasicParsing http://localhost:3000/api/shop/health
```

The storefront should return HTTP 200, and the shop health endpoint should return `{"status":"ok"}`.

For a production build and run:

```powershell
npm.cmd run build
npm.cmd start
```

MongoDB credentials are server-only. The Express backend exits clearly if `MONGODB_URI` is missing or MongoDB cannot be reached.

On Windows, if PowerShell execution policy blocks `npm.ps1`, use `npm.cmd`:

```powershell
npm.cmd ci
npm.cmd run dev
```

To start a local MongoDB container with Docker:

```powershell
docker run --name everyday-mongo -p 127.0.0.1:27017:27017 -v everyday-mongo-data:/data/db -d mongo:8
```

### Environment variables

| Variable | Description |
| --- | --- |
| `MONGODB_URI` | Required backend connection URI. Keep Atlas credentials server-side. |
| `MONGODB_DB` | Database name; defaults to `everyday_shop`. |
| `API_PORT` | Express port; defaults to `4000`. |
| `SHOP_API_URL` | Private Express origin, defaults to `http://127.0.0.1:4000`. Set before building and keep it synchronized with `API_PORT`. |
| `TEST_MONGODB_URI` | Optional test-only MongoDB connection. Without it, integration tests launch a temporary MongoDB using `mongodb-memory-server` (first run downloads a binary). |

Use `.env` for shared Next.js and Express settings. The standalone backend loads `.env`, not `.env.local`. Never commit credentials or `.env`.

## Architecture

```text
Browser -> Next.js :3000
              /api/shop/* -> Express :4000 -> MongoDB
              /api/login, /api/users -> existing mock Next.js handlers

src/app/                       Next.js routes and mock API handlers
src/features/shop/             Storefront, cart/checkout hook, API service and shared shop domain
src/features/auth/             Demo login and browser session
src/features/users/            Demo user management, validation and API service
src/features/dashboard/        Dashboard shell and home
src/server/                    Express app, MongoDB, order logic, catalog and seed
src/features/*/__tests__/      Feature tests (Jest for shop; Vitest for demo features)
__tests__/                     Cross-feature integration and route tests
```

The browser uses feature-specific services and same-origin requests through Next.js rewrites. MongoDB credentials never reach the client. The shop domain contains only browser/server-safe types and pricing helpers; database and order code stays in `src/server`. A separate Express service is used rather than a custom Next.js server, keeping standard Next.js build/start behavior. Product prices are read from MongoDB at checkout, never trusted from the browser. Order line items snapshot names and prices.

### Toast notifications

Client components can pair `useToast()` from `src/hooks/use-toast.ts` with `<Toast toast={toast} onDismiss={dismissToast} />`. Call `showToast(message, variant)` with `success`, `error`, `info`, or `warning`. Notifications are dismissible and expire after eight seconds; pass a duration in milliseconds as the third argument, or `null` for important messages that must remain visible. Showing another message replaces the current one and restarts its timer.

### Shop API

| Method | Path | Response |
| --- | --- | --- |
| GET | `/api/shop/health` | Database ping and `{ "status": "ok" }` |
| GET | `/api/shop/products` | `{ "products": [...] }` |
| POST | `/api/shop/orders` | `201 { "order": { "id", "subtotal", "shipping", "total", "status" } }` |

Order request example:

```json
{
  "customer": {
    "name": "Demo Customer",
    "email": "demo@example.com",
    "address": "123 Sample Street",
    "city": "Sample City",
    "postalCode": "12345"
  },
  "items": [{ "productId": "go-bottle", "quantity": 2 }]
}
```

Quantities must be integers from 1 to 10, with unique product IDs. Bad input returns `400`, oversized bodies `413`, and database failures `503`, all with `{ "error": "..." }`. All monetary values in API responses are cents. There is no stock decrement or real payment.

Checkout accepts an optional `Idempotency-Key` header (1–128 letters, digits, hyphens or underscores). A retry with the same key and order details returns the original confirmation; reusing it for different details returns `409`. Clients that omit the header retain the original behavior. The storefront keeps its retry key in the current tab's session storage and reuses it after an uncertain result, including a reload when storage is available. If the details have changed, check whether the earlier order was confirmed before deliberately starting a new order.

The bag is stored in local storage. Changes from another tab are synchronized when safe; conflicting changes require a choice before editing or checkout. Browser storage cannot provide atomic cross-tab updates, so simultaneous writes can still race. If storage is blocked, the storefront warns that the bag or retry state may not survive a reload. If a confirmed bag cannot be cleared, it warns against ordering it again and attempts same-tab recovery; recovery cannot be guaranteed when storage is unavailable or across tabs.

## Commands and tests

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run both services with reload |
| `npm run dev:web` / `npm run dev:api` | Run services separately |
| `npm run seed` | Add missing catalog products |
| `npm run build` | Create the Next.js production build |
| `npm start` | Start both production services after building |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm test` | Jest shop tests, then original Vitest regression suite |
| `npm run test:shop` | Jest + React Testing Library + Supertest/MongoDB |
| `npm run test:legacy` | Original login/dashboard tests |

The complete suite currently includes 43 Jest shop tests and 73 Vitest login, dashboard, and integration tests.

Jest tests cover filtering/sorting, product details, cart persistence/removal/limits, storage/network failures, checkout success/failure, database persistence, shipping threshold, malformed input, and tampered client prices. Database tests use a unique test database and drop only that database afterward. Do not provide production credentials for testing.

The original mock account is `admin` / `admin`; its session is in `sessionStorage`. Unauthenticated dashboard visits and logout return to `/login`; choose **Demo sign in** from the storefront to open it.

## GitHub Actions / deployment

`.github/workflows/test.yml` runs on pushes and pull requests with Node 22 and a MongoDB 8 service: clean install, lint, type-check, Jest and Vitest tests, and a production build. Push this project to GitHub to activate it.

The existing optional `.github/workflows/deploy.yml` deploys a successful **Test** run on `main` to a Node server using SSH/rsync and pm2. Configure:

- GitHub environment: `production`.
- Repository variables: `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_PATH`, `PM2_APP_NAME`.
- Secrets: `DEPLOY_SSH_KEY`, `DEPLOY_KNOWN_HOSTS`.
- Server: Node 22.12+, npm, pm2, rsync, MongoDB access, and a provisioned `.env` in the deployment directory.

The deploy sync preserves `.env`; `npm start` runs both services. Seed the target database explicitly once with `npm run seed`. The default private API origin must remain port 4000 for this workflow; if changing it, set `SHOP_API_URL` in the workflow build environment as well as on the server. Use a reverse proxy with HTTPS for public access.

Before any real launch, replace the mock auth, protect/rate-limit checkout, add payment-provider verification and provider-level idempotency, inventory management, tax/shipping rules, and a customer-data retention/privacy policy. Do not treat this demo as production-ready.
