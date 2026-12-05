import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    // Project name
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 60,
    },

    // Project description
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    
    // Project README content (Markdown)
    readme: {
      type: String,
      default: "",
    },

    // Technologies used in the project
    technologies: {
      type: [String],
      required: true,
      validate: {
        validator: (value) => value.length > 0,
        message: "Select at least one technology",
      },
    },

    // Project visibility
    visibility: {
      type: String,
      enum: ["private", "public"],
      default: "private",
    },

    // Unique ID for public sharing
    shareId: {
      type: String,
      unique: true,
      sparse: true,
    },

    // Project owner
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Team members
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  {
    timestamps: true,
  },
);

const Project = mongoose.model("Project", projectSchema);

export default Project;
