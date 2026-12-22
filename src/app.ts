import compression from "compression";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import hpp from "hpp";
import * as i18nextMiddleware from "i18next-http-middleware";
import i18next from "./config/i18n.ts";
import errorMiddleware from "./middlewares/error.middleware.ts";
import loggerMiddleware from "./middlewares/logger.middleware.ts";
import { globalLimiter } from "./middlewares/rate-Limit.middleware.ts";
import ApiError from "./utils/ApiError.ts";

import addressRoutes from "./modules/address/address.route.ts";
import authRoutes from "./modules/auth/auth.route.ts";
import brandRoutes from "./modules/brands/brand.route.ts";
import cartRoutes from "./modules/cart/cart.route.ts";
import categoryRoutes from "./modules/categories/category.route.ts";
import couponRoutes from "./modules/coupons/coupon.route.ts";
import notificationRoutes from "./modules/notifications/notification.route.ts";
import orderRoutes from "./modules/orders/order.route.ts";
import paymentRoutes from "./modules/payments/payment.route.ts";
import paymobRoutes from "./modules/payments/paymob.route.ts";
import productRoutes from "./modules/products/product.route.ts";
import recommendationRoutes from "./modules/recommendations/recommendation.route.ts";
import reviewRoutes from "./modules/reviews/review.route.ts";
import settingRoutes from "./modules/settings/setting.route.ts";
import shippingMethodRoutes from "./modules/shipping-methods/shippingMethod.route.ts";
import userRoutes from "./modules/users/user.route.ts";
import wishlistRoutes from "./modules/wishlists/wishlist.route.ts";

const app = express();

app.set("trust proxy", 1);
app.set("query parser", "extended");
app.get("/health", (req, res) => void res.json({ status: "ok" }));

app.use(loggerMiddleware);
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(i18nextMiddleware.handle(i18next));
app.use(compression());
app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: true, limit: "20kb" }));
app.use(hpp());

app.use("/api/v1/paymob", paymobRoutes);
app.use(globalLimiter);

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/brands", brandRoutes);
app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/addresses", addressRoutes);
app.use("/api/v1/coupons", couponRoutes);
app.use("/api/v1/cart", cartRoutes);
app.use("/api/v1/wishlists", wishlistRoutes);
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/v1/reviews", reviewRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/settings", settingRoutes);
app.use("/api/v1/shipping-methods", shippingMethodRoutes);
app.use("/api/v1/recommendations", recommendationRoutes);

app.all("*splat", (req, res, next) => {
  next(new ApiError(`Can't find ${req.originalUrl} on this server`, 404));
});

app.use(errorMiddleware);

export default app;
