# Shopora Setup Guide

## Requirements

Make sure you have the following installed:

- Node.js 24
- npm
- MongoDB
- Redis
- Docker and Docker Compose (optional)

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Shopora
```

### 2. Configure Environment Variables

Create your environment file:

```bash
cp .env.example .env
```

Update `.env` with your database credentials, JWT secrets, SMTP settings, and external service API keys.

### 3. Install Dependencies

```bash
npm install
```

## Running the Project

### Option 1: Using Docker

Build and start the application:

```bash
docker compose up -d --build
```

Check the API:

```text
http://localhost/health
```

Expected response:

```json
{
  "status": "ok"
}
```

### Option 2: Without Docker

Make sure MongoDB and Redis are running locally.

Start the API:

```bash
npx tsx watch --env-file=.env src/server.ts
```

Start the background worker in a second terminal:

```bash
npx tsx watch --env-file=.env src/worker.ts
```

**Note:** The worker must be running for email delivery and order expiration jobs.

## Environment Configuration

Configure the following services in `.env`:

| Service | Required Variables |
|---|---|
| Application | `NODE_ENV`, `PORT` |
| Frontend | `CLIENT_URL` |
| API | `API_URL` |
| Database | `MONGO_URI` |
| Redis | `REDIS_URL` |
| Authentication | `JWT_SECRET`, `JWT_EXPIRES_IN` |
| Email | `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASSWORD`, `EMAIL_FROM` |
| Cloudinary | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` |
| Paymob | `PAYMOB_SECRET_KEY`, `PAYMOB_PUBLIC_KEY`, `PAYMOB_HMAC_SECRET`, `PAYMOB_INTEGRATION_ID` |
| AI | `ANTHROPIC_API_KEY` |
| Monitoring | `SENTRY_DSN`, `LOG_LEVEL` |

## API Access

Once the server is running:

- API Base URL: `http://localhost/api/v1`
- Health Check: `http://localhost/health`

Protected endpoints require:

```http
Authorization: Bearer <token>
```

## Troubleshooting

- **MongoDB connection error:** Check `MONGO_URI` and make sure MongoDB is running.
- **Redis connection error:** Check `REDIS_URL` and Redis availability.
- **Email issues:** Verify SMTP credentials and worker status.
- **Payment issues:** Verify Paymob credentials and webhook configuration.
- **Image upload issues:** Check Cloudinary credentials.

## Notes

- Never commit `.env` or expose API secrets.
- Keep `.env.example` updated without including real credentials.
- Make sure both the API and worker are running during local development.
