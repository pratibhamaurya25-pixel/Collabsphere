import { randomBytes } from "crypto";
import Project from "../models/Project.js";
import User from "../models/User.js";

// CREATE PROJECT
export const createProject = async (req, res) => {
  try {
    const { name, description, technologies, visibility, members } = req.body;

    // Validate required fields
    if (
      !name ||
      !description ||
      !Array.isArray(technologies) ||
      technologies.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, description and technologies are required",
      });
    }

    // Find team members using their email addresses
    const memberEmails = Array.isArray(members) ? members : [];

    const uniqueEmails = [
      ...new Set(memberEmails.map((email) => email.trim().toLowerCase())),
    ];

    const memberUsers = await User.find({
      email: { $in: uniqueEmails },
    });

    // Check whether all emails belong to registered users
    if (memberUsers.length !== uniqueEmails.length) {
      return res.status(400).json({
        success: false,
        message: "Some team members are not registered users",
      });
    }

    // Create project
    const project = await Project.create({
      name,
      description,
      technologies,
      visibility,
      owner: req.userId,
      members: memberUsers.map((user) => user._id),
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    console.error("Create Project Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while creating project",
    });
  }
};

// GET ALL PROJECTS FOR LOGGED-IN USER
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [{ owner: req.userId }, { members: req.userId }],
    })
      .populate("owner", "fullName email")
      .populate("members", "fullName email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error("Get Projects Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching projects",
    });
  }
};

// GET SINGLE PROJECT BY ID
export const getProjectById = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      $or: [{ owner: req.userId }, { members: req.userId }],
    })
      .populate("owner", "fullName email")
      .populate("members", "fullName email");

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    return res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    console.error("Get Project Details Error:", error);

    if (error.name === "CastError") {
      return res.status(404).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while fetching project details",
    });
  }
};

// INVITE A MEMBER TO PROJECT
export const inviteProjectMember = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Member email is required",
      });
    }

    // Only the project owner can invite members
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.userId,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or you are not the owner",
      });
    }

    // Find registered user by email
    const member = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "No registered user found with this email",
      });
    }

    // Prevent owner from being added as a member
    if (member._id.toString() === project.owner.toString()) {
      return res.status(400).json({
        success: false,
        message: "Project owner is already part of this project",
      });
    }

    // Prevent duplicate members
    if (project.members.some((id) => id.toString() === member._id.toString())) {
      return res.status(400).json({
        success: false,
        message: "This user is already a project member",
      });
    }

    project.members.push(member._id);
    await project.save();

    return res.status(200).json({
      success: true,
      message: "Member invited successfully",
      member: {
        _id: member._id,
        fullName: member.fullName,
        email: member.email,
      },
    });
  } catch (error) {
    console.error("Invite Project Member Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while inviting member",
    });
  }
};

export const removeProjectMember = async (req, res) => {
  try {
    const { memberId } = req.params;

    // Find project owned by the logged-in user
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.userId,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or you are not the owner",
      });
    }

    // Check whether the user is a project member
    const isMember = project.members.some((id) => id.toString() === memberId);

    if (!isMember) {
      return res.status(404).json({
        success: false,
        message: "This user is not a project member",
      });
    }

    // Remove member from project
    project.members = project.members.filter(
      (id) => id.toString() !== memberId,
    );

    await project.save();

    return res.status(200).json({
      success: true,
      message: "Team member removed successfully",
    });
  } catch (error) {
    console.error("Remove Project Member Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while removing member",
    });
  }
};

export const updateProject = async (req, res) => {
  try {
    const { name, description, technologies, visibility, readme } = req.body;

    // Find project owned by the logged-in user
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.userId,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or you are not the owner",
      });
    }

    // Validate project name
    if (!name || name.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: "Project name must contain at least 3 characters",
      });
    }

    // Validate description
    if (!description || !description.trim()) {
      return res.status(400).json({
        success: false,
        message: "Project description is required",
      });
    }

    // Validate technologies
    if (!Array.isArray(technologies) || technologies.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Select at least one technology",
      });
    }

    // Validate visibility
    if (!["private", "public"].includes(visibility)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project visibility",
      });
    }

    // Update project details
    project.name = name.trim();
    project.description = description.trim();
    project.technologies = technologies;
    project.visibility = visibility;

    if (typeof readme === "string") {
      project.readme = readme;
    }

    await project.save();

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      project,
    });
  } catch (error) {
    console.error("Update Project Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while updating project",
    });
  }
};

export const deleteProject = async (req, res) => {
  try {
    // Find project owned by the logged-in user
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.userId,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or you are not the owner",
      });
    }

    // Delete project from MongoDB
    await Project.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error("Delete Project Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while deleting project",
    });
  }
};

// ENABLE PUBLIC PROJECT SHARING
export const enablePublicSharing = async (req, res) => {
  try {
    // Only the project owner can enable sharing
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.userId,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or you are not the owner",
      });
    }

    // Generate a unique sharing ID if one doesn't exist
    if (!project.shareId) {
      let shareId;

      do {
        shareId = randomBytes(16).toString("hex");
      } while (await Project.exists({ shareId }));

      project.shareId = shareId;
    }

    project.visibility = "public";
    await project.save();

    return res.status(200).json({
      success: true,
      message: "Public sharing enabled successfully",
      shareId: project.shareId,
    });
  } catch (error) {
    console.error("Enable Public Sharing Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while enabling public sharing",
    });
  }
};

// DISABLE PUBLIC PROJECT SHARING
export const disablePublicSharing = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.userId,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or you are not the owner",
      });
    }

    project.visibility = "private";
    project.shareId = undefined;

    await project.save();

    return res.status(200).json({
      success: true,
      message: "Public sharing disabled successfully",
    });
  } catch (error) {
    console.error("Disable Public Sharing Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while disabling public sharing",
    });
  }
};

// GET PUBLIC PROJECT (NO LOGIN REQUIRED)
export const getPublicProject = async (req, res) => {
  try {
    const project = await Project.findOne({
      shareId: req.params.shareId,
      visibility: "public",
    })
      .select("name description technologies readme createdAt owner")
      .populate("owner", "fullName");

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Shared project not found or sharing has been disabled",
      });
    }

    return res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    console.error("Get Public Project Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching shared project",
    });
  }
};
