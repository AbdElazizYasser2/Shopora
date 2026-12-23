# Shopora Database Design

## Overview

Shopora uses MongoDB as its primary database and Mongoose as its ODM.

The database stores users, products, categories, brands, carts, wishlists, addresses, orders, payments, reviews, coupons, shipping methods, notifications, and settings.

## Database Technology

| Technology | Purpose |
|---|---|
| MongoDB | Primary database |
| Mongoose | Database modeling |
| Redis | Caching and rate limiting |
| BullMQ | Background jobs |

## Collections

### 1. Users
Stores customer and administrator accounts, authentication data, and user roles.

### 2. Products
Stores product information, prices, stock, images, and catalogue details.

### 3. Categories
Manages product categories and classification.

### 4. Brands
Stores brand information and logos.

### 5. Cart
Stores customer shopping carts and their selected products.

### 6. Wishlist
Stores products saved by customers for later.

### 7. Addresses
Stores customer delivery addresses and default address settings.

### 8. Orders
Manages customer orders, order items, totals, shipping information, and order statuses.

### 9. Payments
Stores payment transactions, methods, amounts, and payment statuses. Paymob webhooks are verified using HMAC.

### 10. Reviews
Stores customer product ratings and comments.

### 11. Coupons
Manages discount codes, discount values, expiration dates, and usage limits.

### 12. Shipping Methods
Stores available shipping options, costs, and estimated delivery times.

### 13. Notifications
Stores user notifications, their types, and read status.

### 14. Settings
Stores application configuration and preferences.

## Database Relationships

| Relationship | Type |
|---|---|
| User → Cart | One-to-One |
| User → Wishlist | One-to-One |
| User → Addresses | One-to-Many |
| User → Orders | One-to-Many |
| User → Reviews | One-to-Many |
| User → Notifications | One-to-Many |
| Category → Products | One-to-Many |
| Brand → Products | One-to-Many |
| Product → Reviews | One-to-Many |
| Order → Payments | One-to-Many |
| Cart → Products | Many-to-Many |
| Wishlist → Products | Many-to-Many |
| Order → Products | Many-to-Many |

## Indexing

Recommended indexes for query performance and data integrity:

| Collection | Index | Purpose |
|---|---|---|
| Users | `email` (unique) | Prevent duplicate accounts |
| Products | `category`, `brand` | Catalogue filtering |
| Orders | `user`, `status` | Order queries |
| Reviews | `product` | Product reviews |
| Notifications | `user`, `isRead` | Notification filtering |
| Coupons | `code` (unique) | Coupon lookup |

## Data Integrity and Security

- Passwords are stored as secure hashes.
- Unique indexes prevent duplicate records.
- Mongoose validation ensures valid data.
- Authentication and authorization protect sensitive operations.
- Payment webhooks are verified using HMAC.
- Stock updates are handled to prevent overselling.
- Sensitive credentials are stored in environment variables.

## Redis Usage

Redis supports:

- API caching.
- Rate limiting.
- BullMQ background jobs.
- Scheduled task management.

## Background Jobs

BullMQ handles asynchronous operations such as:

- Email delivery.
- Unpaid order cancellation after 30 minutes.
- Restoring stock for expired orders.

## Notes

This document provides a high-level overview of the Shopora database design. Actual schemas, indexes, and relationships should match the implemented Mongoose models.
