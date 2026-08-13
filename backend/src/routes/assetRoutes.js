import express from "express";

import {
  getDashboardSummary,
  getDashboardMetrics,
  getAssets,
  getAssetById,
  createAsset,
  updateAssetQuantity,
  deleteAsset,
} from "../controllers/assetController.js";

import { authenticate } from "../middlewares/authMiddleware.js";
import { authorize } from "../middlewares/rbacMiddleware.js";

const router = express.Router();

/* Dashboard */

router.get("/dashboard", authenticate, getDashboardSummary);

router.get("/dashboard/metrics", authenticate, getDashboardMetrics);

/* Inventory */

router.get("/", authenticate, getAssets);

router.get("/:id", authenticate, getAssetById);

/* Inventory Management */

router.post(
  "/",
  authenticate,
  authorize("ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"),
  createAsset,
);

router.patch(
  "/:id",
  authenticate,
  authorize("ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"),
  updateAssetQuantity,
);

router.delete("/:id", authenticate, authorize("ADMIN"), deleteAsset);

export default router;
