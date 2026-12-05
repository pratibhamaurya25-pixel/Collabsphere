import express from "express";

import { getProjectAnalytics, getDashboardAnalytics } from "../controllers/analyticsController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Get project analytics
router.get(
  "/:projectId/analytics",
  authMiddleware,
  getProjectAnalytics
);

// Get dashboard analytics
router.get(
  "/dashboard",
  authMiddleware,
  getDashboardAnalytics
);

export default router;