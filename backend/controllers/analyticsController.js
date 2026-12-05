import Project from "../models/Project.js";
import Note from "../models/Note.js";
import File from "../models/File.js";

// Get project analytics
export const getProjectAnalytics = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { period = "This Month" } = req.query;

    // Check project access
    const project = await Project.findOne({
      _id: projectId,
      $or: [{ owner: req.userId }, { members: req.userId }],
    }).populate("owner members", "fullName email");

    if (!project) {
      return res.status(404).json({
        message: "Project not found or access denied",
      });
    }

    // Calculate date range
    const now = new Date();
    const startDate = new Date();

    if (period === "This Week") {
      startDate.setDate(now.getDate() - 7);
    } else if (period === "This Year") {
      startDate.setMonth(0, 1);
      startDate.setHours(0, 0, 0, 0);
    } else {
      startDate.setDate(1);
      startDate.setHours(0, 0, 0, 0);
    }

    // Fetch project notes and files
    const notes = await Note.find({ project: projectId }).populate(
      "author",
      "fullName",
    );

    const files = await File.find({ project: projectId }).populate(
      "uploadedBy",
      "fullName",
    );

    // Period-based counts
    const periodNotes = notes.filter((note) => note.createdAt >= startDate);

    const periodFiles = files.filter((file) => file.createdAt >= startDate);

    const periodActivities = periodNotes.length + periodFiles.length;

    // Team members including owner
    const teamMembers = [project.owner, ...project.members];

    // Remove duplicate users
    const uniqueMembers = [
      ...new Map(
        teamMembers.map((member) => [member._id.toString(), member]),
      ).values(),
    ];

    // Team contributions
    const contributions = uniqueMembers.map((member) => {
      const memberNotes = periodNotes.filter(
        (note) => note.author?._id.toString() === member._id.toString(),
      );

      const memberFiles = periodFiles.filter(
        (file) => file.uploadedBy?._id.toString() === member._id.toString(),
      );

      return {
        _id: member._id,
        name: member.fullName,
        role:
          member._id.toString() === project.owner._id.toString()
            ? "Owner"
            : "Member",
        notes: memberNotes.length,
        files: memberFiles.length,
        total: memberNotes.length + memberFiles.length,
      };
    });

    // Recent activities
    const recentActivities = [
      ...periodNotes.map((note) => ({
        name: note.author?.fullName || "Unknown",
        action: "created a new note",
        target: note.title,
        createdAt: note.createdAt,
      })),

      ...periodFiles.map((file) => ({
        name: file.uploadedBy?.fullName || "Unknown",
        action: "uploaded a file",
        target: file.originalName,
        createdAt: file.createdAt,
      })),
    ]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 10);

    res.status(200).json({
      message: "Analytics fetched successfully",

      stats: {
        teamMembers: uniqueMembers.length,
        notesCreated: periodNotes.length,
        filesUploaded: periodFiles.length,
        activities: periodActivities,
      },

      contributions,

      recentActivities,
    });
  } catch (error) {
    console.error("Analytics error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// Get dashboard analytics
export const getDashboardAnalytics = async (req, res) => {
  try {
    // Find projects where the logged-in user is owner or member
    const projects = await Project.find({
      $or: [
        { owner: req.userId },
        { members: req.userId },
      ],
    }).populate("owner members", "fullName");

    // Get all project IDs
    const projectIds = projects.map((project) => project._id);

    // Get all notes and files from these projects
    const notes = await Note.find({
      project: { $in: projectIds },
    })
      .populate("author", "fullName")
      .populate("project", "name");

    const files = await File.find({
      project: { $in: projectIds },
    })
      .populate("uploadedBy", "fullName")
      .populate("project", "name");

    // Collect unique team members
    const teamMemberIds = new Set();

    projects.forEach((project) => {
      [project.owner, ...project.members].forEach((member) => {
        if (member?._id.toString() !== req.userId.toString()) {
          teamMemberIds.add(member._id.toString());
        }
      });
    });

    // Prepare recent activities
    const recentActivities = [
      ...notes.map((note) => ({
        name: note.author?.fullName || "Unknown",
        action: "created a note in",
        target: note.project?.name || "Unknown Project",
        createdAt: note.createdAt,
      })),

      ...files.map((file) => ({
        name: file.uploadedBy?.fullName || "Unknown",
        action: "uploaded a file in",
        target: file.project?.name || "Unknown Project",
        createdAt: file.createdAt,
      })),
    ]
      .sort(
        (a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt)
      )
      .slice(0, 5);

    res.status(200).json({
      success: true,
      stats: {
        totalProjects: projects.length,
        teamMembers: teamMemberIds.size,
        totalNotes: notes.length,
        totalFiles: files.length,
      },
      recentActivities,
    });
  } catch (error) {
    console.error("Dashboard analytics error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard analytics",
    });
  }
};
