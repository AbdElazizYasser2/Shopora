# Shopora

A REST API for an online store, built with Node.js, Express 5, TypeScript and MongoDB. Arabic and English responses are picked from the `Accept-Language` header.

## Features

- JWT authentication, password reset by email, and role-based access
- Products, categories, brands, cart, wishlist, addresses and reviews
- Orders with stock control, coupons and shipping methods
- Card payments through Paymob, confirmed by an HMAC-verified webhook
- Unpaid card orders are cancelled after 30 minutes and the stock is restored
- Real-time notifications with Socket.IO
- Product recommendations based on order, cart and wishlist history (Claude API)
- Redis caching and rate limiting, BullMQ background jobs
- Image uploads to Cloudinary
- Logging with Pino, error tracking with Sentry

## Tech stack

Node.js, Express 5, TypeScript, MongoDB (Mongoose), Redis, BullMQ, Socket.IO, Docker, Nginx

## Getting started

### With Docker

```bash
git clone <repository-url>
cd Shopora
cp .env.example .env   # then fill in the values
docker compose up -d --build
```

The API is served at `http://localhost`, and `http://localhost/health` should return `{"status":"ok"}`.

### Without Docker

You need Node.js 24, MongoDB and Redis running locally.

```bash
npm install
cp .env.example .env
npx tsx watch --env-file=.env src/server.ts
```

Start the worker in a second terminal. Emails and order expiry depend on it.

```bash
npx tsx watch --env-file=.env src/worker.ts
```

## Environment variables

| Variable                                                                             | Description                                     |
| ------------------------------------------------------------------------------------ | ----------------------------------------------- |
| `NODE_ENV`,`PORT`                                                                    | Environment and server port                     |
| `CLIENT_URL`                                                                         | Frontend origin, used for CORS and redirects    |
| `API_URL`                                                                            | Public API address, used by the payment webhook |
| `MONGO_URI`,`REDIS_URL`                                                              | Database connections                            |
| `JWT_SECRET`,`JWT_EXPIRES_IN`                                                        | Token signing                                   |
| `EMAIL_HOST`,`EMAIL_PORT`,`EMAIL_USER`,`EMAIL_PASSWORD`,`EMAIL_FROM`                 | SMTP settings                                   |
| `CLOUDINARY_CLOUD_NAME`,`CLOUDINARY_API_KEY`,`CLOUDINARY_API_SECRET`                 | Image storage                                   |
| `PAYMOB_SECRET_KEY`,`PAYMOB_PUBLIC_KEY`,`PAYMOB_HMAC_SECRET`,`PAYMOB_INTEGRATION_ID` | Payments                                        |
| `ANTHROPIC_API_KEY`                                                                  | Recommendations                                 |
| `SENTRY_DSN`,`LOG_LEVEL`                                                             | Monitoring                                      |

## Main endpoints

All routes start with `/api/v1`.

| Route                                    | Purpose                         |
| ---------------------------------------- | ------------------------------- |
| `/auth`                                  | Register, login, password reset |
| `/users`                                 | User management (admin)         |
| `/products`,`/categories`,`/brands`      | Catalogue                       |
| `/cart`,`/wishlists`,`/addresses`        | Customer data                   |
| `/orders`,`/coupons`,`/shipping-methods` | Ordering                        |
| `/payments`,`/paymob`                    | Transactions and checkout       |
| `/reviews`,`/notifications`,`/settings`  | Reviews, alerts, preferences    |
| `/recommendations`                       | Suggested products              |

Protected routes expect `Authorization: Bearer <token>`.

## Project structure

```
src/
  config/        database, Redis, Socket.IO, i18n, Cloudinary
  constants/     shared values
  locales/       ar and en translations
  middlewares/   auth, errors, validation, upload, cache, rate limit
  modules/       one folder per feature
  queues/        BullMQ queues
  services/      email, payments, notifications, AI
  seeders/       sample data
  app.ts         Express app
  server.ts      API entry point
  worker.ts      background jobs
nginx/           reverse proxy config
```

## Roadmap

- Automated tests
- API documentation with Swagger
- Refunds through Paymob
- CI with GitHub Actions
