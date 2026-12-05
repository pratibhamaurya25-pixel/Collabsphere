import { useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import "../styles/CreateProject.css";

import {
  Code2,
  ArrowLeft,
  FolderPlus,
  Plus,
  X,
  Users,
  Globe,
  Lock,
  Sparkles,
  CheckCircle2,
  FolderKanban,
  Layers,
  FileText,
} from "lucide-react";

function CreateProject() {
  const [loading, setLoading] = useState(false);
  // Project form data
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    visibility: "private",
  });

  // Selected technologies
  const [technologies, setTechnologies] = useState([]);

  // Team member email
  const [memberEmail, setMemberEmail] = useState("");

  // Team members list
  const [members, setMembers] = useState([]);

  // Error and success messages
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Available technologies
  const availableTechnologies = [
    "React",
    "JavaScript",
    "TypeScript",
    "Node.js",
    "Express",
    "MongoDB",
    "Python",
    "HTML",
    "CSS",
    "Tailwind CSS",
    "Next.js",
    "Firebase",
  ];

  // Handle input changes
  function handleChange(e) {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });

    setError("");
    setSuccess("");
  }

  // Select or remove technology
  function toggleTechnology(technology) {
    setTechnologies((previous) => {
      if (previous.includes(technology)) {
        return previous.filter((item) => item !== technology);
      }

      return [...previous, technology];
    });

    setError("");
  }

  // Add team member
  function addMember() {
    const email = memberEmail.trim().toLowerCase();

    if (!email) {
      setError("Please enter a team member email.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (members.includes(email)) {
      setError("This member has already been added.");
      return;
    }

    setMembers([...members, email]);
    setMemberEmail("");
    setError("");
    setSuccess("");
  }

  // Remove team member
  function removeMember(email) {
    setMembers(members.filter((member) => member !== email));
  }

  // Create project

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.name.trim()) {
      setError("Please enter a project name.");
      return;
    }

    if (formData.name.trim().length < 3) {
      setError("Project name must contain at least 3 characters.");
      return;
    }

    if (!formData.description.trim()) {
      setError("Please enter a project description.");
      return;
    }

    if (technologies.length === 0) {
      setError("Please select at least one technology.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/projects", {
        name: formData.name.trim(),
        description: formData.description.trim(),
        technologies,
        visibility: formData.visibility,
        members,
      });

      setSuccess(response.data.message || "Project created successfully!");

      // Reset form after successful creation
      setFormData({
        name: "",
        description: "",
        visibility: "private",
      });

      setTechnologies([]);
      setMembers([]);
      setMemberEmail("");
    } catch (error) {
      console.error("Create Project Error:", error);

      setError(
        error.response?.data?.message ||
          "Something went wrong while creating the project.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="create-project-page">
      {/* HEADER */}

      <header className="create-project-header">
        <Link to="/" className="create-logo">
          <div className="create-logo-icon">
            <Code2 size={22} />
          </div>

          <span>
            Collab<span>Sphere</span>
          </span>
        </Link>

        <Link to="/dashboard" className="back-dashboard">
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>
      </header>

      {/* MAIN CONTENT */}

      <main className="create-project-container">
        {/* PAGE HEADING */}

        <div className="create-page-heading">
          <div className="create-heading-icon">
            <FolderPlus size={25} />
          </div>

          <div>
            <span className="create-eyebrow">YOUR WORKSPACE</span>

            <h1>Create a New Project</h1>

            <p>
              Bring your ideas to life. Set up your project and invite your team
              to collaborate.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="create-project-grid">
            {/* LEFT FORM */}

            <div className="create-project-main">
              {/* PROJECT DETAILS */}

              <section className="create-section">
                <div className="create-section-heading">
                  <div className="section-icon">
                    <FolderKanban size={19} />
                  </div>

                  <div>
                    <h2>Project Details</h2>
                    <p>Give your project a name and description.</p>
                  </div>
                </div>

                <div className="create-field">
                  <label htmlFor="project-name">
                    Project Name <span>*</span>
                  </label>

                  <input
                    id="project-name"
                    type="text"
                    name="name"
                    placeholder="e.g. CollabSphere"
                    value={formData.name}
                    onChange={handleChange}
                    maxLength={60}
                  />

                  <small>Choose a clear name for your project.</small>
                </div>

                <div className="create-field">
                  <label htmlFor="project-description">
                    Project Description <span>*</span>
                  </label>

                  <textarea
                    id="project-description"
                    name="description"
                    placeholder="Describe what your project is about..."
                    rows="5"
                    maxLength={500}
                    value={formData.description}
                    onChange={handleChange}
                  />

                  <small>{formData.description.length}/500 characters</small>
                </div>
              </section>

              {/* TECHNOLOGIES */}

              <section className="create-section">
                <div className="create-section-heading">
                  <div className="section-icon">
                    <Layers size={19} />
                  </div>

                  <div>
                    <h2>Technology Stack</h2>
                    <p>Select the technologies used in your project.</p>
                  </div>
                </div>

                <div className="technology-grid">
                  {availableTechnologies.map((technology) => (
                    <button
                      type="button"
                      key={technology}
                      className={`technology-chip ${
                        technologies.includes(technology)
                          ? "technology-selected"
                          : ""
                      }`}
                      onClick={() => toggleTechnology(technology)}
                    >
                      {technologies.includes(technology) && (
                        <CheckCircle2 size={14} />
                      )}

                      {technology}
                    </button>
                  ))}
                </div>

                <p className="technology-count">
                  {technologies.length} technologies selected
                </p>
              </section>

              {/* VISIBILITY */}

              <section className="create-section">
                <div className="create-section-heading">
                  <div className="section-icon">
                    <Globe size={19} />
                  </div>

                  <div>
                    <h2>Project Visibility</h2>
                    <p>Choose who can view your project.</p>
                  </div>
                </div>

                <div className="visibility-grid">
                  <button
                    type="button"
                    className={`visibility-card ${
                      formData.visibility === "private"
                        ? "visibility-selected"
                        : ""
                    }`}
                    onClick={() =>
                      setFormData({
                        ...formData,
                        visibility: "private",
                      })
                    }
                  >
                    <Lock size={21} />

                    <strong>Private</strong>

                    <span>Only project members can access this project.</span>

                    {formData.visibility === "private" && (
                      <CheckCircle2 className="visibility-check" />
                    )}
                  </button>

                  <button
                    type="button"
                    className={`visibility-card ${
                      formData.visibility === "public"
                        ? "visibility-selected"
                        : ""
                    }`}
                    onClick={() =>
                      setFormData({
                        ...formData,
                        visibility: "public",
                      })
                    }
                  >
                    <Globe size={21} />

                    <strong>Public</strong>

                    <span>Anyone with the public link can view it.</span>

                    {formData.visibility === "public" && (
                      <CheckCircle2 className="visibility-check" />
                    )}
                  </button>
                </div>
              </section>
            </div>

            {/* RIGHT SIDEBAR */}

            <aside className="create-project-sidebar">
              {/* TEAM MEMBERS */}

              <section className="create-section team-section">
                <div className="create-section-heading">
                  <div className="section-icon">
                    <Users size={19} />
                  </div>

                  <div>
                    <h2>Invite Team</h2>
                    <p>Add people to collaborate.</p>
                  </div>
                </div>

                <label className="team-label">Team Member Email</label>

                <div className="invite-input">
                  <input
                    type="email"
                    placeholder="member@example.com"
                    value={memberEmail}
                    onChange={(e) => {
                      setMemberEmail(e.target.value);
                      setError("");
                    }}
                  />

                  <button
                    type="button"
                    onClick={addMember}
                    aria-label="Add team member"
                  >
                    <Plus size={18} />
                  </button>
                </div>

                <div className="member-list">
                  {members.length === 0 ? (
                    <div className="empty-members">
                      <Users size={25} />

                      <p>No team members added yet.</p>
                    </div>
                  ) : (
                    members.map((member) => (
                      <div className="member-item" key={member}>
                        <div className="member-avatar">
                          {member.charAt(0).toUpperCase()}
                        </div>

                        <span>{member}</span>

                        <button
                          type="button"
                          onClick={() => removeMember(member)}
                          aria-label={`Remove ${member}`}
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <small className="team-hint">
                  Team invitations will be sent after backend integration.
                </small>
              </section>

              {/* PROJECT SUMMARY */}

              <section className="create-section summary-section">
                <div className="create-section-heading">
                  <div className="section-icon">
                    <FileText size={19} />
                  </div>

                  <div>
                    <h2>Project Summary</h2>
                    <p>Your project overview.</p>
                  </div>
                </div>

                <div className="summary-item">
                  <span>Project Name</span>
                  <strong>{formData.name || "Not specified"}</strong>
                </div>

                <div className="summary-item">
                  <span>Technologies</span>
                  <strong>{technologies.length} selected</strong>
                </div>

                <div className="summary-item">
                  <span>Team Members</span>
                  <strong>{members.length} added</strong>
                </div>

                <div className="summary-item">
                  <span>Visibility</span>
                  <strong>
                    {formData.visibility === "private" ? "Private" : "Public"}
                  </strong>
                </div>
              </section>

              {/* AI TIP */}

              <div className="create-ai-tip">
                <Sparkles size={20} />

                <h3>Build smarter with AI</h3>

                <p>
                  Once your project is ready, Gemini AI will help explain code
                  and generate documentation.
                </p>
              </div>
            </aside>
          </div>

          {/* ERROR AND SUCCESS */}

          {error && <div className="create-message create-error">{error}</div>}

          {success && (
            <div className="create-message create-success">
              <CheckCircle2 size={17} />
              {success}
            </div>
          )}

          {/* FORM ACTIONS */}

          <div className="create-form-actions">
            <Link to="/dashboard" className="cancel-project-btn">
              Cancel
            </Link>

            <button
              type="submit"
              className="submit-project-btn"
              disabled={loading}
            >
              <Plus size={18} />
              {loading ? "Creating Project..." : "Create Project"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default CreateProject;
