
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

import "../styles/Projects.css";
import "../components/DashboardSidebar.css";

import {
  LayoutDashboard,
  FolderKanban,
  Sparkles,
  Settings,
  LogOut,
  Code2,
  Search,
  Plus,
  ArrowUpRight,
  MoreHorizontal,
} from "lucide-react";

function Projects() {
  // Get logged-in user and logout function
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Logout handler
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const [search, setSearch] = useState("");
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch projects
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);

        const response = await API.get("/projects");

        setProjects(response.data.projects || []);
      } catch (error) {
        console.error("Fetch Projects Error:", error);

        setError(
          error.response?.data?.message ||
            "Unable to fetch projects."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  // Search projects
  const filteredProjects = projects.filter((project) =>
    `${project.name || ""} ${project.description || ""} ${(project.technologies || []).join(" ")}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="dashboard-layout">

      {/* SIDEBAR */}
      <aside className="dashboard-sidebar">

        <Link to="/" className="dashboard-logo">
          <div className="dashboard-logo-icon">
            <Code2 size={22} />
          </div>

          <span>
            Collab<span>Sphere</span>
          </span>
        </Link>

        <div className="sidebar-section">
          <p className="sidebar-label">WORKSPACE</p>

          <Link to="/dashboard" className="sidebar-link">
            <LayoutDashboard size={19} />
            Dashboard
          </Link>

          <Link
            to="/projects"
            className="sidebar-link selected"
          >
            <FolderKanban size={19} />
            My Projects
          </Link>

          <Link to="/ai-assistant" className="sidebar-link">
            <Sparkles size={19} />
            AI Assistant
          </Link>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">PREFERENCES</p>

          <Link to="/settings" className="sidebar-link">
            <Settings size={19} />
            Settings
          </Link>
        </div>

        {/* LOGGED-IN USER DETAILS */}
        <div className="sidebar-bottom">

          <div className="sidebar-user">

            <div className="user-avatar">
              {user?.fullName?.charAt(0).toUpperCase() || "U"}
            </div>

            <div>
              <strong>{user?.fullName || "User"}</strong>
              <small>{user?.email || ""}</small>
            </div>

          </div>

          {/* LOGOUT BUTTON */}
          <button
            type="button"
            onClick={handleLogout}
            className="sidebar-link logout-link"
          >
            <LogOut size={18} />
            Logout
          </button>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        <header className="dashboard-topbar">
          <div className="dashboard-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search projects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </header>

        <div className="dashboard-content">

          {/* PAGE HEADER */}
          <section className="my-projects-header">
            <div>
              <p className="welcome-date">YOUR WORKSPACE</p>
              <h1>My Projects</h1>
              <p>
                Manage and track all your development projects.
              </p>
            </div>

            <Link
              to="/create-project"
              className="create-project-btn"
            >
              <Plus size={19} />
              Create New Project
            </Link>
          </section>

          {/* PROJECT SUMMARY */}
          <section className="my-projects-stats">

            <div className="my-project-stat">
              <span>Total Projects</span>
              <h2>{projects.length}</h2>
            </div>

            <div className="my-project-stat">
              <span>Public Projects</span>
              <h2>
                {
                  projects.filter(
                    (p) => p.visibility === "public"
                  ).length
                }
              </h2>
            </div>

            <div className="my-project-stat">
              <span>Private Projects</span>
              <h2>
                {
                  projects.filter(
                    (p) => p.visibility === "private"
                  ).length
                }
              </h2>
            </div>

          </section>

          {/* PROJECT LIST */}
          <section className="my-projects-section">

            <div className="my-projects-section-heading">
              <div>
                <h2>All Projects</h2>
                <p>
                  Explore and continue working on your projects.
                </p>
              </div>

              <span>{filteredProjects.length} Projects</span>
            </div>

            {loading && <p>Loading projects...</p>}

            {error && (
              <p className="create-error">{error}</p>
            )}

            <div className="my-projects-grid">

              {filteredProjects.map((project) => (
                <div
                  className="my-project-card"
                  key={project._id}
                >

                  <div className="my-project-card-top">

                    <div className="project-icon purple">
                      <Code2 />
                    </div>

                    <button
                      className="more-btn"
                      title="More options"
                    >
                      <MoreHorizontal size={20} />
                    </button>

                  </div>

                  <h3>{project.name}</h3>

                  <p>{project.description}</p>

                  <span className="project-category">
                    {(project.technologies || []).join(" • ") ||
                      "No technologies added"}
                  </span>

                  <div className="my-project-status">
                    {project.visibility === "public"
                      ? "Public Project"
                      : "Private Project"}
                  </div>

                  <div className="project-progress-heading">
                    <small>Team Members</small>
                    <small>
                      {(project.members || []).length + 1}
                    </small>
                  </div>

                  <div className="my-project-card-footer">

                    <div className="project-members">
                      {[project.owner, ...(project.members || [])]
                        .filter(Boolean)
                        .map((member, index) => {
                          const memberName =
                            typeof member === "string"
                              ? member
                              : member.fullName ||
                                member.name ||
                                member.email ||
                                "User";

                          return (
                            <span
                              key={
                                member._id ||
                                member.email ||
                                index
                              }
                              title={memberName}
                            >
                              {memberName.charAt(0).toUpperCase()}
                            </span>
                          );
                        })}
                    </div>

                    <Link to={`/project/${project._id}`}>
                      Open Project <ArrowUpRight size={15} />
                    </Link>

                  </div>
                </div>
              ))}

            </div>

            {!loading &&
              !error &&
              filteredProjects.length === 0 && (
                <div className="my-projects-empty">
                  <FolderKanban size={35} />
                  <h3>No projects found</h3>
                  <p>
                    Create a new project to get started.
                  </p>
                </div>
              )}

          </section>
        </div>
      </main>
    </div>
  );
}

export default Projects;
