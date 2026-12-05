import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/ProjectDetails.css";

import {
  ArrowLeft,
  FolderKanban,
  Globe,
  Lock,
  Users,
  FileText,
  Code2,
  BarChart3,
  Settings,
  Plus,
  CalendarDays,
  Clock,
  MoreHorizontal,
  Sparkles,
} from "lucide-react";

function ProjectDetails() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [activeTab, setActiveTab] = useState("Overview");
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Recent activity states
const [recentActivities, setRecentActivities] = useState([]);
const [activityLoading, setActivityLoading] = useState(true);
const [activityError, setActivityError] = useState("");

  // Invite member states
  const [memberEmail, setMemberEmail] = useState("");
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteMessage, setInviteMessage] = useState("");
  const [inviteError, setInviteError] = useState("");
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [removeLoadingId, setRemoveLoadingId] = useState(null);
  const [removeError, setRemoveError] = useState("");

  // Edit project states
  const [showEditForm, setShowEditForm] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editMessage, setEditMessage] = useState("");
  const [editError, setEditError] = useState("");

  // Delete project states
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Public sharing states
  const [shareLoading, setShareLoading] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const [shareError, setShareError] = useState("");

  // Edit form data
  const [editFormData, setEditFormData] = useState({
    name: "",
    description: "",
    technologies: [],
  });

  // Fetch project details from backend
  useEffect(() => {
    const fetchProjectDetails = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(`/projects/${id}`);
        setProject(response.data.project);
      } catch (error) {
        console.error("Fetch Project Details Error:", error);

        setError(
          error.response?.data?.message || "Unable to fetch project details.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProjectDetails();
  }, [id]);

  // Fetch recent project activities
useEffect(() => {
  const fetchRecentActivities = async () => {
    try {
      setActivityLoading(true);
      setActivityError("");

      const response = await API.get(`/projects/${id}/analytics`);

      setRecentActivities(response.data.recentActivities || []);
    } catch (error) {
      console.error("Fetch Recent Activities Error:", error);

      setActivityError(
        error.response?.data?.message ||
          "Unable to load recent activities."
      );
    } finally {
      setActivityLoading(false);
    }
  };

  if (id) {
    fetchRecentActivities();
  }
}, [id]);

  // ENABLE PUBLIC SHARING
  const handleEnableSharing = async () => {
    try {
      setShareLoading(true);
      setShareError("");
      setShareMessage("");

      const response = await API.post(`/projects/${id}/share`);
      const shareId = response.data.shareId;

      // Update project immediately after backend success
      setProject((prev) => ({
        ...prev,
        visibility: "public",
        shareId,
      }));

      const publicUrl = `${window.location.origin}/public/project/${shareId}`;

      try {
        await navigator.clipboard.writeText(publicUrl);
        setShareMessage("Public link generated and copied successfully!");
      } catch {
        setShareMessage(`Public sharing enabled! Copy this link: ${publicUrl}`);
      }
    } catch (error) {
      console.error("Enable Sharing Error:", error);

      setShareError(
        error.response?.data?.message || "Unable to enable public sharing.",
      );
    } finally {
      setShareLoading(false);
    }
  };

  // DISABLE PUBLIC SHARING
  const handleDisableSharing = async () => {
    try {
      setShareLoading(true);
      setShareError("");
      setShareMessage("");

      const response = await API.delete(`/projects/${id}/share`);

      setProject((prev) => ({
        ...prev,
        visibility: "private",
        shareId: undefined,
      }));

      setShareMessage(
        response.data.message || "Public sharing disabled successfully.",
      );
    } catch (error) {
      console.error("Disable Sharing Error:", error);

      setShareError(
        error.response?.data?.message || "Unable to disable public sharing.",
      );
    } finally {
      setShareLoading(false);
    }
  };

  // COPY PUBLIC PROJECT LINK
  const handleCopyShareLink = async () => {
    try {
      const publicUrl = `${window.location.origin}/public/project/${project.shareId}`;

      await navigator.clipboard.writeText(publicUrl);

      setShareMessage("Public link copied successfully!");
      setShareError("");
    } catch (error) {
      console.error("Copy Share Link Error:", error);

      setShareError("Unable to copy the public link.");
      setShareMessage("");
    }
  };

  // INVITE TEAM MEMBER
  const handleInviteMember = async (e) => {
    e.preventDefault();

    if (!memberEmail.trim()) {
      setInviteError("Please enter an email address.");
      return;
    }

    try {
      setInviteLoading(true);
      setInviteError("");
      setInviteMessage("");

      const response = await API.post(`/projects/${id}/members`, {
        email: memberEmail.trim(),
      });

      const newMember = response.data.member;

      setProject((prev) => ({
        ...prev,
        members: [...(prev.members || []), newMember],
      }));

      setMemberEmail("");
      setInviteMessage(response.data.message || "Member invited successfully!");
      setShowInviteForm(false);
    } catch (error) {
      setInviteError(
        error.response?.data?.message || "Unable to invite member.",
      );
    } finally {
      setInviteLoading(false);
    }
  };

  // REMOVE TEAM MEMBER
  const handleRemoveMember = async (memberId) => {
    const confirmRemove = window.confirm(
      "Are you sure you want to remove this member?",
    );

    if (!confirmRemove) return;

    try {
      setRemoveLoadingId(memberId);
      setRemoveError("");

      await API.delete(`/projects/${id}/members/${memberId}`);

      setProject((prev) => ({
        ...prev,
        members: prev.members.filter((member) => member._id !== memberId),
      }));
    } catch (error) {
      console.error("Remove Member Error:", error);

      setRemoveError(
        error.response?.data?.message || "Unable to remove team member.",
      );
    } finally {
      setRemoveLoadingId(null);
    }
  };

  // Show loading message
  if (loading) {
    return (
      <div className="project-details-page">Loading project details...</div>
    );
  }

  // Show error message
  if (error || !project) {
    return (
      <div className="project-details-page">
        <p>{error || "Project not found."}</p>

        <button onClick={() => navigate("/projects")}>Back to Projects</button>
      </div>
    );
  }

  // UPDATE PROJECT
  const handleEditProject = async (e) => {
    e.preventDefault();

    try {
      setEditLoading(true);
      setEditError("");
      setEditMessage("");

      const response = await API.put(`/projects/${id}`, {
        name: editFormData.name.trim(),
        description: editFormData.description.trim(),
        technologies: editFormData.technologies,
        visibility: project.visibility,
      });

      setProject((prev) => ({
        ...prev,
        ...response.data.project,
        owner: prev.owner,
        members: prev.members,
      }));

      setEditMessage(response.data.message || "Project updated successfully!");

      setShowEditForm(false);
    } catch (error) {
      console.error("Update Project Error:", error);

      setEditError(
        error.response?.data?.message || "Unable to update project.",
      );
    } finally {
      setEditLoading(false);
    }
  };

  // OPEN EDIT FORM
  const handleOpenEditForm = () => {
    setEditFormData({
      name: project.name || "",
      description: project.description || "",
      technologies: project.technologies || [],
    });

    setEditError("");
    setEditMessage("");
    setShowEditForm(true);
  };

  // DELETE PROJECT
  const handleDeleteProject = async () => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this project? This action cannot be undone.",
    );

    if (!confirmDelete) return;

    try {
      setDeleteLoading(true);
      setDeleteError("");

      await API.delete(`/projects/${id}`);

      navigate("/projects");
    } catch (error) {
      console.error("Delete Project Error:", error);

      setDeleteError(
        error.response?.data?.message || "Unable to delete project.",
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  // TEAM MEMBERS
  const teamMembers = [
    ...(project.owner ? [{ ...project.owner, role: "Owner" }] : []),

    ...(project.members || []).map((member) => ({
      ...member,
      role: "Member",
    })),
  ];

  const tabs = [
    { name: "Overview", icon: FolderKanban },
    { name: "Notes", icon: FileText },
    { name: "Files", icon: Code2 },
    { name: "Team", icon: Users },
    { name: "Analytics", icon: BarChart3 },
  ];

  return (
    <div className="project-details-page">
      <header className="project-details-header">
        <Link to="/dashboard" className="project-details-logo">
          <div className="brand-icon">
            <Code2 size={22} />
          </div>
          <span>CollabSphere</span>
        </Link>

        <div className="header-right">
          <Link to="/dashboard" className="back-dashboard-link">
            <ArrowLeft size={18} />
            Back to Dashboard
          </Link>

          <button className="project-settings-btn" title="Project settings">
            <Settings size={19} />
          </button>
        </div>
      </header>

      <main className="project-details-container">
        <section className="project-overview-card">
          <div className="project-title-row">
            <div className="project-title-left">
              <div className="project-large-icon">
                <FolderKanban size={30} />
              </div>

              <div>
                <div className="project-badges">
                  <span className="project-status">{project.status}</span>

                  <span className="project-status">Active Project</span>

                  <span className="project-visibility">
                    {project.visibility === "private" ? (
                      <Lock size={13} />
                    ) : (
                      <Globe size={13} />
                    )}

                    {project.visibility === "private" ? "Private" : "Public"}
                  </span>
                </div>

                <h1>{project.name}</h1>

                <p className="project-created-date">
                  <CalendarDays size={14} />
                  Created on{" "}
                  {new Date(project.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>

            <div className="project-title-actions">
              <button
                className="project-primary-btn"
                onClick={() => navigate(`/project/${id}/ai`)}
              >
                <Sparkles size={17} />
                AI Assistant
              </button>

              <button
                className="project-primary-btn"
                onClick={() => {
                  setShowInviteForm((prev) => !prev);
                  setInviteError("");
                  setInviteMessage("");
                }}
              >
                <Plus size={17} />
                Invite Members
              </button>

              {project.visibility !== "public" ? (
                <button
                  className="project-primary-btn"
                  onClick={handleEnableSharing}
                  disabled={shareLoading}
                >
                  <Globe size={17} />
                  {shareLoading ? "Enabling..." : "Enable Public Sharing"}
                </button>
              ) : (
                <>
                  <button
                    className="project-primary-btn"
                    onClick={handleCopyShareLink}
                    disabled={shareLoading}
                  >
                    <Globe size={17} />
                    Copy Public Link
                  </button>

                  <button
                    className="project-delete-btn"
                    onClick={handleDisableSharing}
                    disabled={shareLoading}
                  >
                    {shareLoading ? "Disabling..." : "Disable Sharing"}
                  </button>

                  {project.shareId && (
                    <button
                      className="project-primary-btn"
                      onClick={() =>
                        navigate(`/public/project/${project.shareId}`)
                      }
                    >
                      <Globe size={17} />
                      View Public Page
                    </button>
                  )}
                </>
              )}

              <button
                className="project-primary-btn"
                onClick={handleOpenEditForm}
              >
                <Settings size={17} />
                Edit Project
              </button>

              <button
                className="project-delete-btn"
                onClick={handleDeleteProject}
                disabled={deleteLoading}
              >
                {deleteLoading ? "Deleting..." : "Delete Project"}
              </button>

              <button className="project-more-btn" title="More options">
                <MoreHorizontal size={22} />
              </button>
            </div>
          </div>

          {deleteError && (
            <div className="invite-error-message">{deleteError}</div>
          )}

          {shareMessage && (
            <div className="invite-success-message">{shareMessage}</div>
          )}

          {shareError && (
            <div className="invite-error-message">{shareError}</div>
          )}

          <p className="project-main-description">{project.description}</p>
        </section>

        {/* INVITE FORM */}
        {showInviteForm && (
          <form
            className="project-section-card project-invite-form"
            onSubmit={handleInviteMember}
          >
            <div className="invite-form-heading">
              <div className="invite-form-icon">
                <Users size={22} />
              </div>

              <div>
                <h2>Invite a Team Member</h2>
                <p>Collaborate with others on this project.</p>
              </div>
            </div>

            <div className="invite-input-group">
              <label htmlFor="memberEmail">Email Address</label>

              <input
                id="memberEmail"
                type="email"
                placeholder="Enter registered user's email"
                value={memberEmail}
                onChange={(e) => setMemberEmail(e.target.value)}
                required
              />
            </div>

            <div className="invite-form-actions">
              <button
                type="submit"
                className="project-primary-btn"
                disabled={inviteLoading}
              >
                <Plus size={17} />
                {inviteLoading ? "Inviting..." : "Send Invitation"}
              </button>

              <button
                type="button"
                className="invite-cancel-btn"
                onClick={() => setShowInviteForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {inviteMessage && (
          <div className="invite-success-message">{inviteMessage}</div>
        )}

        {inviteError && (
          <div className="invite-error-message">{inviteError}</div>
        )}

        {/* EDIT PROJECT FORM */}
        {showEditForm && (
          <form
            className="project-section-card project-invite-form project-edit-form"
            onSubmit={handleEditProject}
          >
            <div className="invite-form-heading">
              <div className="invite-form-icon">
                <Settings size={22} />
              </div>

              <div>
                <h2>Edit Project</h2>
                <p>Update your project information.</p>
              </div>
            </div>

            <div className="invite-input-group">
              <label>Project Name</label>
              <input
                type="text"
                value={editFormData.name}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    name: e.target.value,
                  })
                }
                required
              />
            </div>

            <div className="invite-input-group">
              <label>Description</label>
              <textarea
                value={editFormData.description}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    description: e.target.value,
                  })
                }
                required
              />
            </div>

            <div className="invite-input-group">
              <label>Technologies (comma separated)</label>

              <input
                type="text"
                value={editFormData.technologies.join(", ")}
                onChange={(e) =>
                  setEditFormData({
                    ...editFormData,
                    technologies: e.target.value
                      .split(",")
                      .map((tech) => tech.trim())
                      .filter(Boolean),
                  })
                }
                placeholder="React, Node.js, MongoDB"
                required
              />
            </div>

            <div className="invite-form-actions">
              <button
                type="submit"
                className="project-primary-btn"
                disabled={editLoading}
              >
                {editLoading ? "Saving..." : "Save Changes"}
              </button>

              <button
                type="button"
                className="invite-cancel-btn"
                onClick={() => setShowEditForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {editMessage && (
          <div className="invite-success-message">{editMessage}</div>
        )}

        {editError && <div className="invite-error-message">{editError}</div>}

        {/* PROJECT TABS */}
        <nav className="project-tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;

            return (
              <button
                key={tab.name}
                className={`project-tab ${
                  activeTab === tab.name ? "active" : ""
                }`}
                onClick={() => {
                  if (tab.name === "Notes") {
                    navigate(`/project/${id}/notes`);
                  } else if (tab.name === "Files") {
                    navigate(`/project/${id}/files`);
                  } else if (tab.name === "Team") {
                    navigate(`/project/${id}/team`);
                  } else if (tab.name === "Analytics") {
                    navigate(`/project/${id}/analytics`);
                  } else {
                    setActiveTab(tab.name);
                  }
                }}
              >
                <Icon size={17} />
                {tab.name}
              </button>
            );
          })}
        </nav>

        {/* OVERVIEW */}
        {activeTab === "Overview" && (
          <div className="project-content-grid">
            <div className="project-main-column">
              <section className="project-section-card">
                <div className="project-section-heading">
                  <div>
                    <h2>Technology Stack</h2>
                    <p>Technologies used in this project</p>
                  </div>

                  <Code2 size={21} />
                </div>

                <div className="project-tech-list">
                  {project.technologies.map((tech) => (
                    <span className="project-tech-tag" key={tech}>
                      {tech}
                    </span>
                  ))}
                </div>
              </section>

              <section className="project-section-card">
                <div className="project-section-heading">
                  <div>
                    <h2>Recent Activity</h2>
                    <p>Latest updates from your team</p>
                  </div>

                  <Clock size={21} />
                </div>

                <div className="project-activity-list">
  {activityLoading ? (
    <p>Loading recent activities...</p>
  ) : activityError ? (
    <p>{activityError}</p>
  ) : recentActivities.length === 0 ? (
    <p>No recent activity available yet.</p>
  ) : (
    recentActivities.map((activity, index) => (
      <div
        className="project-activity-item"
        key={`${activity.createdAt}-${index}`}
      >
        <div className="activity-icon">
          <Clock size={18} />
        </div>

        <div className="activity-details">
          <p>
            <strong>{activity.name || "User"}</strong>{" "}
            {activity.action}
          </p>

          {activity.target && (
            <p className="activity-target">
              {activity.target}
            </p>
          )}

          <small>
            {activity.createdAt
              ? new Date(activity.createdAt).toLocaleString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : ""}
          </small>
        </div>
      </div>
    ))
  )}
</div>
              </section>
            </div>

            <aside className="project-sidebar">
              <section className="project-section-card">
                <div className="project-section-heading">
                  <div>
                    <h2>Team Members</h2>
                    <p>{teamMembers.length} people in this project</p>
                  </div>

                  <Users size={21} />
                </div>

                <div className="project-member-list">
                  {teamMembers.map((member) => (
                    <div className="project-member-item" key={member._id}>
                      <div className="member-avatar">
                        {(
                          member.fullName ||
                          member.name ||
                          member.email ||
                          "User"
                        )
                          .split(" ")
                          .map((word) => word[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2)}
                      </div>

                      <div className="member-info">
                        <h3>
                          {member.fullName ||
                            member.name ||
                            member.email ||
                            "Unknown User"}
                        </h3>

                        <p>{member.role}</p>
                      </div>

                      {member.role !== "Owner" && (
                        <button
                          type="button"
                          className="remove-member-btn"
                          onClick={() => handleRemoveMember(member._id)}
                          disabled={removeLoadingId === member._id}
                        >
                          {removeLoadingId === member._id
                            ? "Removing..."
                            : "Remove"}
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {removeError && <p className="error-message">{removeError}</p>}

                <button
                  className="invite-member-link"
                  onClick={() => {
                    setShowInviteForm(true);
                    setInviteError("");
                    setInviteMessage("");
                  }}
                >
                  <Plus size={16} />
                  Invite a member
                </button>
              </section>

              <section className="project-section-card project-info-card">
                <h2>Project Information</h2>

                <div className="project-info-row">
                  <span>Visibility</span>
                  <strong>
                    {project.visibility === "private" ? "Private" : "Public"}
                  </strong>
                </div>

                <div className="project-info-row">
                  <span>Owner</span>
                  <strong>{project.owner?.fullName || "Unknown"}</strong>
                </div>

                <div className="project-info-row">
                  <span>Team size</span>
                  <strong>{teamMembers.length} people</strong>
                </div>
              </section>
            </aside>
          </div>
        )}

        {/* OTHER TABS */}
        {activeTab !== "Overview" && (
          <section className="project-section-card project-tab-placeholder">
            {activeTab === "Notes" && <FileText size={35} />}
            {activeTab === "Files" && <Code2 size={35} />}
            {activeTab === "Team" && <Users size={35} />}
            {activeTab === "Analytics" && <BarChart3 size={35} />}

            <h2>{activeTab}</h2>

            <p>
              The {activeTab.toLowerCase()} section will be developed in the
              upcoming steps.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}

export default ProjectDetails;
