import express from "express";

import {
  createNote,
  getProjectNotes,
  updateNote,
  deleteNote
} from "../controllers/noteController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Create a note
router.post("/:projectId/notes", authMiddleware, createNote);

// Get all project notes
router.get("/:projectId/notes", authMiddleware, getProjectNotes);

// Update a note
router.put("/:projectId/notes/:noteId", authMiddleware, updateNote);

// Delete a note
router.delete("/:projectId/notes/:noteId", authMiddleware, deleteNote);

export default router;