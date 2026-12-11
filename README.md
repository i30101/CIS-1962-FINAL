# Price Tracker

CIS 1962 final project

Price Tracker is a site where you can track the price and availability of products you like. I wanted to build it to keep track of mechanical keyboard parts, such as prebuilt keyboards, keycaps, switches, and more. This is because there are a lot of different vendors that each have different prices. 

After you create your account, you can create an item which is a specific product. Afterwards, you add links to online vendors, and price data will be tracked. You can also set notification preferences so you get Twilio messages when a price drops below your set amount. 

## Features

- Accounts with session-based login
- Watchlist items with up to 8 store links each
- Current price and stock for every store, plus the best in-stock option
- Price history chart for each item
- Alert rules with a max price, an in-stock condition, or both, and optional SMS
- Alert feed with dismissable alerts
- Scheduled checks every 3 hours, plus a "Check now" button

## How pages are read

Each link goes through these steps, from most to least reliable:

1. **Shopify:** most keyboard shops run on Shopify, which has a public product JSON at `/products/<handle>.js`. If that endpoint is rate limited, the store's public search endpoint is used insteads
2. **schema.org:** many other stores put `Product` data in a `<script type="application/ld+json">` tag, which is parsed directly
3. **LLM:** for any other page, the cleaned HTML is sent to Google's Gemini model, which returns the price, the stock status, and CSS selectors for both. The selectors are saved for that site (`SiteSelector` table), so later checks on the same site read the page with the selectors and skip the model

Sites that block automated requests (403/429 responses or bot challenge pages) are marked **unsupported** and skipped by scheduled checks

## Tech stack

| Part       | Tech                                                                    |
| ---------- | ----------------------------------------------------------------------- |
| Frontend   | React + TypeScript (Vite), React Router, shadcn/ui + Tailwind, Recharts |
| Backend    | Node.js, Express 5, TypeScript, Zod for request validation              |
| Database   | PostgreSQL on Neon, accessed through Prisma                             |
| Auth       | Session cookies (httpOnly, SameSite=Lax), bcrypt password hashes        |
| Scraping   | fetch + Cheerio                                                         |
| LLM        | Google Gen AI SDK (Gemini) with structured JSON output                  |
| SMS        | Twilio                                                                  |
| Scheduling | GitHub Actions cron calling a protected endpoint                        |
| Deployment | Vercel (frontend), Render (backend), Neon (database)                    |

### Technologies not covered in class (extra credit)

- **LLM-based extraction** of price and stock from arbitrary product pages using the Google Gen AI SDK (Gemini) with structured JSON output, with the selectors it finds cached per site (`server/src/extractors/llm.ts`)
- **Twilio** SMS for alert delivery (`server/src/services/smsService.ts`)
- **Prisma ORM** for the database schema, migrations and queries (`server/prisma/schema.prisma`)

## Project structure

```
client/                 React app
  src/pages/            Watchlist, ItemPage, Alerts, Settings, AuthPage
  src/components/       Navbar, LinkTable, RuleList, PriceChart, ui/ (shadcn)
  src/lib/              API helper, auth context, types
server/                 Express API
  prisma/               Schema and migrations
  src/routes/           Routers
  src/controllers/      Request validation and responses
  src/services/         Business logic and database access
  src/extractors/       Shopify, schema.org and LLM page readers
  src/middleware/       Auth and cron secret checks
.github/workflows/      Scheduled price checks
render.yaml             Render blueprint for the API
```

## Running locally

You need Node 24+ and a Postgres database (a free Neon database works, or a local one)

```bash
npm install
npm --prefix server install
npm --prefix client install

cp server/.env.example server/.env   # then fill in DATABASE_URL and CRON_SECRET
npm --prefix server exec prisma migrate deploy

npm run dev
```

The API runs on http://localhost:3100 and the app on http://localhost:5173. Vite forwards `/api` requests to the API, so the app and API share one origin

`GEMINI_API_KEY` and the `TWILIO_*` variables are optional, without them, pages that need the LLM are marked unsupported and texts are skipped. Twilio trial accounts can only send preset messages, so on a trial set `TWILIO_TEMPLATE` (e.g. `sms_account_alerts`) and that preset is sent instead of the alert text

| Variable              | Purpose                                         |
| --------------------- | ----------------------------------------------- |
| `DATABASE_URL`        | Postgres connection string                      |
| `PORT`                | API port (default 3100)                         |
| `CRON_SECRET`         | Bearer token required by `POST /api/checks/run` |
| `GEMINI_API_KEY`      | Gemini API key for the LLM extractor            |
| `TWILIO_ACCOUNT_SID`  | Twilio account                                  |
| `TWILIO_AUTH_TOKEN`   | Twilio auth token                               |
| `TWILIO_PHONE_NUMBER` | Number texts are sent from                      |
| `TWILIO_TEMPLATE`     | Preset message name for Twilio trial accounts   |

Lint and format with `npm run lint`, `npm run format`

## API

All routes are under `/api`. Every route except register, login, logout and health needs the session cookie. Errors come back as `{ "error": "message" }`

| Method | Route                | Description                                     |
| ------ | -------------------- | ----------------------------------------------- |
| POST   | `/auth/register`     | Create an account and log in                    |
| POST   | `/auth/login`        | Log in                                          |
| POST   | `/auth/logout`       | Log out                                         |
| GET    | `/auth/me`           | Current user                                    |
| PATCH  | `/auth/me`           | Set or clear the phone number                   |
| GET    | `/items`             | Watchlist items with their links                |
| POST   | `/items`             | Create an item `{ name }`                       |
| GET    | `/items/:id`         | One item with links and rules                   |
| PATCH  | `/items/:id`         | Rename an item `{ name }`                       |
| DELETE | `/items/:id`         | Delete an item                                  |
| GET    | `/items/:id/history` | Price snapshots for every link of the item      |
| POST   | `/items/:id/check`   | Check every link of the item now                |
| POST   | `/items/:id/links`   | Add a store link `{ url }` and check it         |
| DELETE | `/links/:id`         | Remove a link                                   |
| POST   | `/items/:id/rules`   | Add a rule `{ maxPrice, needInStock, sendSms }` |
| PATCH  | `/rules/:id`         | Update a rule                                   |
| DELETE | `/rules/:id`         | Delete a rule                                   |
| GET    | `/alerts`            | Latest 100 alerts                               |
| DELETE | `/alerts/:id`        | Dismiss an alert                                |
| POST   | `/checks/run`        | Check all links (needs `CRON_SECRET`)           |
| GET    | `/health`            | Health check                                    |

An alert is created when a check moves a link from not matching a rule to matching it, so a link that stays in stock under the max price does not alert again on every check

## Deployment

1. **Neon:** create a project and copy the connection string
2. **Render:** create a Blueprint from this repo (`render.yaml`), set `DATABASE_URL`, `GEMINI_API_KEY` and the Twilio variables. The build runs `prisma migrate deploy`
3. **Vercel:** import the repo with `client` as the root directory. `client/vercel.json` forwards `/api/*` to the Render URL, so the session cookie stays first-party
4. **GitHub Actions:** add the repo secrets `API_URL` (the Render URL) and `CRON_SECRET` (same value as on Render)

## Known limitations

- Prices are assumed to be in US dollars
- For Shopify links with a `?variant=` parameter, that variant is tracked when the product JSON is available. Otherwise the cheapest available variant is used
- Render's free tier sleeps when idle, so the first request after a while can take up to a minute

## AI usage

I used AI to format the README, in particular the the tables to be visually consistent.