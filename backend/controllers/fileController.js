import File from "../models/File.js";
import Project from "../models/Project.js";
import fs from "fs";


// Check whether user has access to project
const checkProjectAccess = async (projectId, userId) => {
  return await Project.findOne({
    _id: projectId,
    $or: [
      { owner: userId },
      { members: userId }
    ]
  });
};


// Upload a file
export const uploadFile = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await checkProjectAccess(projectId, req.userId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found or access denied"
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "Please select a file"
      });
    }

    const newFile = await File.create({
      name: req.file.originalname,
      originalName: req.file.originalname,
      filePath: req.file.path,
      mimeType: req.file.mimetype,
      size: req.file.size,
      project: projectId,
      uploadedBy: req.userId
    });

    const savedFile = await newFile.populate(
      "uploadedBy",
      "fullName email"
    );

    res.status(201).json({
      message: "File uploaded successfully",
      file: savedFile
    });

  } catch (error) {
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      message: error.message
    });
  }
};


// Get all project files
export const getProjectFiles = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await checkProjectAccess(projectId, req.userId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found or access denied"
      });
    }

    const files = await File.find({
      project: projectId
    })
      .populate("uploadedBy", "fullName email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Files fetched successfully",
      files
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// Download a file
export const downloadFile = async (req, res) => {
  try {
    const { projectId, fileId } = req.params;

    const project = await checkProjectAccess(projectId, req.userId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found or access denied"
      });
    }

    const file = await File.findOne({
      _id: fileId,
      project: projectId
    });

    if (!file || !fs.existsSync(file.filePath)) {
      return res.status(404).json({
        message: "File not found"
      });
    }

    res.download(file.filePath, file.originalName);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};


// Delete a file
export const deleteFile = async (req, res) => {
  try {
    const { projectId, fileId } = req.params;

    const project = await checkProjectAccess(projectId, req.userId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found or access denied"
      });
    }

    const file = await File.findOne({
      _id: fileId,
      project: projectId
    });

    if (!file) {
      return res.status(404).json({
        message: "File not found"
      });
    }

    const isUploader = file.uploadedBy.toString() === req.userId;
    const isProjectOwner = project.owner.toString() === req.userId;

    if (!isUploader && !isProjectOwner) {
      return res.status(403).json({
        message: "Only the uploader or project owner can delete this file"
      });
    }

    if (fs.existsSync(file.filePath)) {
      fs.unlinkSync(file.filePath);
    }

    await file.deleteOne();

    res.status(200).json({
      message: "File deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};