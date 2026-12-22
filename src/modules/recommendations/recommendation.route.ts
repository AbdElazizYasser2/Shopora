import { Router } from "express";
import { protect } from "../../middlewares/auth.middleware.ts";
import { getMyRecommendations } from "./recommendation.controller.ts";

const router = Router();

router.get("/", protect, getMyRecommendations);

export default router;
