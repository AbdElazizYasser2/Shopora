# Shopora Architecture

## Overview

Shopora is a REST API for an online store built with Node.js, Express 5, TypeScript, and MongoDB.

The application follows a modular architecture, where each feature is organized into a separate module. Shared services and infrastructure components are used across the application.

## High-Level Architecture

```text
Client
  |
  v
Nginx (Reverse Proxy)
  |
  v
Express 5 API
  |
  +-- Middlewares
  |     Authentication
  |     Validation
  |     Error Handling
  |     Caching & Rate Limiting
  |     File Uploads
  |
  +-- Feature Modules
  |     Auth
  |     Users
  |     Products
  |     Categories
  |     Brands
  |     Cart & Wishlist
  |     Addresses
  |     Orders
  |     Payments
  |     Reviews
  |     Notifications
  |     Recommendations
  |
  +-- Shared Services
  |     Email
  |     Payments
  |     Notifications
  |     AI Recommendations
  |
  +-- Infrastructure
        MongoDB
        Redis
        Cloudinary
        Socket.IO
        BullMQ
        Sentry

Background Worker
  |
  +-- Email Jobs
  +-- Order Expiration Jobs
```

## Application Layers

### 1. API Layer

- `app.ts`: Configures the Express application and middleware.
- `server.ts`: Starts the API server.
- `worker.ts`: Starts the background job processor.

### 2. Feature Modules

Each feature has its own module inside `src/modules/`.

Main modules include:

- **Authentication:** Registration, login, JWT, and password reset.
- **Users:** User management and role-based access.
- **Products:** Product management and catalogue operations.
- **Categories & Brands:** Product classification.
- **Cart & Wishlist:** Customer shopping data.
- **Addresses:** Customer address management.
- **Orders:** Order processing and stock control.
- **Payments:** Paymob integration and checkout.
- **Reviews:** Product reviews and ratings.
- **Notifications:** Real-time user notifications.
- **Recommendations:** AI-powered product suggestions.

### 3. Shared Services

The `src/services/` directory contains reusable business services:

- Email service
- Payment service
- Notification service
- AI recommendation service

### 4. Infrastructure

| Technology | Responsibility |
|---|---|
| MongoDB | Main database |
| Mongoose | Database modeling |
| Redis | Caching and rate limiting |
| BullMQ | Background job processing |
| Socket.IO | Real-time communication |
| Cloudinary | Image storage |
| Pino | Application logging |
| Sentry | Error tracking |
| Nginx | Reverse proxy |

## Important Workflows

### Authentication

1. Client sends login credentials.
2. API validates the request.
3. User credentials are verified.
4. JWT tokens are generated.
5. Protected routes use authentication and authorization middleware.

### Payment Processing

1. Customer creates an order.
2. API initiates a Paymob payment.
3. Customer completes the card payment.
4. Paymob sends a webhook to the API.
5. The webhook signature is verified using HMAC.
6. The payment status is updated.

### Order Expiration

1. An unpaid card order is created.
2. A BullMQ job is scheduled.
3. After 30 minutes, the worker checks the order.
4. The unpaid order is cancelled.
5. Reserved stock is restored.

### Background Jobs

BullMQ handles asynchronous operations such as:

- Email delivery.
- Unpaid order expiration.
- Other scheduled background tasks.

The worker runs separately from the API server.

### Real-Time Notifications

Socket.IO provides real-time communication between the server and connected clients, allowing notifications to be delivered without requiring repeated API requests.

### AI Recommendations

The recommendation service uses customer order, cart, and wishlist history to generate personalized product suggestions through the Claude API.

## Project Structure

```text
src/
  config/
    Database, Redis, Socket.IO, i18n, Cloudinary

  constants/
    Shared constants

  locales/
    Arabic and English translations

  middlewares/
    Authentication, validation, errors,
    uploads, caching, rate limiting

  modules/
    Feature-based modules

  queues/
    BullMQ queues

  services/
    Email, payments, notifications, AI

  seeders/
    Sample data

  app.ts
  server.ts
  worker.ts

nginx/
  Reverse proxy configuration
```

## Deployment Architecture

The application supports Docker-based deployment.

- Nginx acts as a reverse proxy.
- Express handles API requests.
- MongoDB stores application data.
- Redis supports caching and background jobs.
- The background worker processes queued tasks.
- External services handle payments, image storage, and monitoring.

## External Integrations

| Service | Purpose |
|---|---|
| Paymob | Card payments |
| Cloudinary | Image uploads |
| Claude API | AI recommendations |
| SMTP | Email delivery |
| Sentry | Error tracking |

## Future Improvements

- Automated testing with Jest.
- API documentation using Swagger.
- Paymob refund integration.
- CI/CD pipeline using GitHub Actions.
