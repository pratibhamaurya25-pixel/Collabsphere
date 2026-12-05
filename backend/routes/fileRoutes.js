import express from "express";

import {
  uploadFile,
  getProjectFiles,
  downloadFile,
  deleteFile
} from "../controllers/fileController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import upload from "../config/multer.js";

const router = express.Router();

// Upload a file
router.post(
  "/:projectId/files",
  authMiddleware,
  upload.single("file"),
  uploadFile
);

// Get all project files
router.get(
  "/:projectId/files",
  authMiddleware,
  getProjectFiles
);

// Download a file
router.get(
  "/:projectId/files/:fileId/download",
  authMiddleware,
  downloadFile
);

// Delete a file
router.delete(
  "/:projectId/files/:fileId",
  authMiddleware,
  deleteFile
);

export default router;