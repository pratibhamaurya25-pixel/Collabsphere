
import express from "express";
import {
  explainContent,
  generateDocumentation,
  generateReadme,
} from "../controllers/geminiController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Explain code or notes
router.post("/explain", authMiddleware, explainContent);

// Generate code documentation
router.post("/docs", authMiddleware, generateDocumentation);

// Generate project README
router.post("/readme", authMiddleware, generateReadme);

export default router;
