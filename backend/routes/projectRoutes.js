
import express from "express";
import {
  createProject,
  getProjects,
  getProjectById,
  inviteProjectMember,
  removeProjectMember,
  updateProject,
  deleteProject,
  enablePublicSharing,
  disablePublicSharing,
  getPublicProject,
} from "../controllers/projectController.js";

import { getProjectAnalytics } from "../controllers/analyticsController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Create a new project
router.post("/", authMiddleware, createProject);

// Get all projects
router.get("/", authMiddleware, getProjects);

// Get a single project by ID
router.get("/:id", authMiddleware, getProjectById);

// Get project analytics and recent activities
router.get(
  "/:projectId/analytics",
  authMiddleware,
  getProjectAnalytics
);

// Invite a member to a project
router.post("/:id/members", authMiddleware, inviteProjectMember);

router.delete(
  "/:id/members/:memberId",
  authMiddleware,
  removeProjectMember
);

router.put("/:id", authMiddleware, updateProject);

router.delete("/:id", authMiddleware, deleteProject);

// Enable public project sharing
router.post("/:id/share", authMiddleware, enablePublicSharing);

// Disable public project sharing
router.delete("/:id/share", authMiddleware, disablePublicSharing);

// Get public project (no login required)
router.get("/public/:shareId", getPublicProject);

export default router;
