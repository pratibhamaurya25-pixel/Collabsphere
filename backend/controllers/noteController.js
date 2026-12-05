
import Note from "../models/Note.js";
import Project from "../models/Project.js";

// Create a new note
export const createNote = async (req, res) => {
  try {
    const { title, content } = req.body;
    const { projectId } = req.params;

    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({
        message: "Title and content are required",
      });
    }

    const project = await Project.findOne({
      _id: projectId,
      $or: [{ owner: req.userId }, { members: req.userId }],
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found or access denied",
      });
    }

    const note = await Note.create({
      title,
      content,
      project: projectId,
      author: req.userId,
    });

    const savedNote = await note.populate("author", "fullName email");

    res.status(201).json({
      message: "Note created successfully",
      note: savedNote,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get all notes of a project
export const getProjectNotes = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findOne({
      _id: projectId,
      $or: [{ owner: req.userId }, { members: req.userId }],
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found or access denied",
      });
    }

    const notes = await Note.find({
      project: projectId,
    })
      .populate("author", "fullName email")
      .sort({ updatedAt: -1 });

    res.status(200).json({
      message: "Notes fetched successfully",
      notes,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Update a note
export const updateNote = async (req, res) => {
  try {
    const { projectId, noteId } = req.params;
    const { title, content } = req.body;

    const project = await Project.findOne({
      _id: projectId,
      $or: [{ owner: req.userId }, { members: req.userId }],
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found or access denied",
      });
    }

    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({
        message: "Title and content are required",
      });
    }

    const note = await Note.findOneAndUpdate(
      {
        _id: noteId,
        project: projectId,
      },
      { title, content },
      { new: true, runValidators: true },
    ).populate("author", "fullName email");

    if (!note) {
      return res.status(404).json({
        message: "Note not found",
      });
    }

    res.status(200).json({
      message: "Note updated successfully",
      note,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Delete a note
export const deleteNote = async (req, res) => {
  try {
    const { projectId, noteId } = req.params;

    const project = await Project.findOne({
      _id: projectId,
      $or: [{ owner: req.userId }, { members: req.userId }],
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found or access denied",
      });
    }

    const note = await Note.findOne({
      _id: noteId,
      project: projectId,
    });

    if (!note) {
      return res.status(404).json({
        message: "Note not found",
      });
    }

    const isAuthor = note.author.toString() === req.userId;
    const isProjectOwner = project.owner.toString() === req.userId;

    if (!isAuthor && !isProjectOwner) {
      return res.status(403).json({
        message: "Only the note author or project owner can delete this note",
      });
    }

    await note.deleteOne();

    res.status(200).json({
      message: "Note deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
