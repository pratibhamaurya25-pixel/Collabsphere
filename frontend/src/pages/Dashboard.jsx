
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

import "../styles/Dashboard.css";
import "../components/DashboardSidebar.css";

import {
  LayoutDashboard,
  FolderKanban,
  Users,
  Sparkles,
  Settings,
  LogOut,
  Plus,
  Search,
  Bell,
  FileText,
  Upload,
  ArrowUpRight,
  Clock,
  MoreHorizontal,
  Code2,
  Globe,
  Database,
  House,
  Activity
} from "lucide-react";

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Logout handler
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const [projects, setProjects] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const [dashboardStats, setDashboardStats] = useState({
    totalProjects: 0,
    teamMembers: 0,
    totalNotes: 0,
    totalFiles: 0,
  });

  const [activities, setActivities] = useState([]);

  // Fetch projects from backend
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await API.get("/projects");

        const fetchedProjects = response.data.projects || [];

        const formattedProjects = fetchedProjects.map((project, index) => ({
          ...project,
          id: project._id,
          category: Array.isArray(project.technologies)
            ? project.technologies.join(", ")
            : project.technologies || "General",

          members: Array.isArray(project.members)
            ? project.members.map((member) => {
                const name =
                  typeof member === "string"
                    ? member
                    : member.fullName || member.name || "";

                return name ? name.charAt(0).toUpperCase() : "?";
              })
            : [],

          color: ["purple", "blue", "green"][index % 3],
        }));

        setProjects(formattedProjects);
      } catch (error) {
        console.error(
          "Dashboard Projects Error:",
          error.response?.data || error.message
        );
      } finally {
        setLoading(false);
      }
    };

    const fetchDashboardAnalytics = async () => {
      try {
        const response = await API.get("/analytics/dashboard");

        setDashboardStats(response.data.stats);
        setActivities(response.data.recentActivities || []);
      } catch (error) {
        console.error("Dashboard analytics error:", error);
      }
    };

    fetchProjects();
    fetchDashboardAnalytics();
  }, []);

  // Search projects
  const filteredProjects = projects.filter((project) => {
    const searchText = searchQuery.toLowerCase().trim();

    return (
      project.name?.toLowerCase().includes(searchText) ||
      project.description?.toLowerCase().includes(searchText) ||
      project.category?.toLowerCase().includes(searchText)
    );
  });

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

          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              isActive ? "sidebar-link selected" : "sidebar-link"
            }
          >
            <LayoutDashboard size={19} />
            Dashboard
          </NavLink>

          <NavLink
            to="/projects"
            className={({ isActive }) =>
              isActive ? "sidebar-link selected" : "sidebar-link"
            }
          >
            <FolderKanban size={19} />
            My Projects
          </NavLink>

          <NavLink
            to="/ai-assistant"
            className={({ isActive }) =>
              isActive ? "sidebar-link selected" : "sidebar-link"
            }
          >
            <Sparkles size={19} />
            AI Assistant
          </NavLink>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">PREFERENCES</p>

          <NavLink
            to="/settings"
            className={({ isActive }) =>
              isActive ? "sidebar-link selected" : "sidebar-link"
            }
          >
            <Settings size={19} />
            Settings
          </NavLink>
        </div>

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
        {/* TOPBAR */}

        <header className="dashboard-topbar">
          <div className="dashboard-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search projects, notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <span>⌘ K</span>
          </div>

          <div className="topbar-right">
            <button className="notification-btn">
              <Bell size={20} />
              <span></span>
            </button>

            <div className="topbar-profile">
              <div className="user-avatar">
                {user?.fullName?.charAt(0).toUpperCase() || "U"}
              </div>

              <div>
                <strong>{user?.fullName || "User"}</strong>
                <small>{user?.email || ""}</small>
              </div>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}

        <div className="dashboard-content">
          {/* WELCOME SECTION */}

          <section className="dashboard-welcome">
            <div>
              <p className="welcome-date">YOUR WORKSPACE</p>

              <h1>
                Welcome back, {user?.fullName || "User"}! 👋
              </h1>

              <p>
                Here's what's happening with your projects today.
              </p>
            </div>

            <div className="welcome-actions">
              <Link to="/" className="back-home-btn">
                <House size={18} />
                Back to Home
              </Link>

              <Link to="/create-project" className="create-project-btn">
                <Plus size={19} />
                Create New Project
              </Link>
            </div>
          </section>

          {/* STATISTICS */}

          <section className="stats-grid">
            <StatCard
              icon={<FolderKanban />}
              title="Total Projects"
              value={dashboardStats.totalProjects}
              change="Your workspace projects"
              color="purple"
            />

            <StatCard
              icon={<Users />}
              title="Team Members"
              value={dashboardStats.teamMembers}
              change="Across all projects"
              color="blue"
            />

            <StatCard
              icon={<FileText />}
              title="Total Notes"
              value={dashboardStats.totalNotes}
              change="Your project notes"
              color="green"
            />

            <StatCard
              icon={<Upload />}
              title="Uploaded Files"
              value={dashboardStats.totalFiles}
              change="Your project files"
              color="orange"
            />
          </section>

          {/* PROJECTS AND ACTIVITY */}

          <section className="dashboard-columns">
            {/* PROJECT SECTION */}

            <div className="dashboard-projects">
              <div className="content-heading">
                <div>
                  <h2>Recent Projects</h2>
                  <p>Continue working on your projects.</p>
                </div>

                <Link to="/projects">
                  View all <ArrowUpRight size={15} />
                </Link>
              </div>

              <div className="dashboard-project-list">
                {loading ? (
                  <p>Loading projects...</p>
                ) : filteredProjects.length === 0 ? (
                  <p>
                    {searchQuery
                      ? "No projects found. Try another search."
                      : "No projects available. Create your first project!"}
                  </p>
                ) : (
                  filteredProjects.map((project) => (
                    <div
                      className="dashboard-project-card"
                      key={project.id}
                    >
                      <div className={`project-icon ${project.color}`}>
                        {project.color === "purple" && <Code2 />}
                        {project.color === "blue" && <Globe />}
                        {project.color === "green" && <Database />}
                      </div>

                      <div className="dashboard-project-info">
                        <div className="project-title-row">
                          <h3>{project.name}</h3>

                          <button className="more-btn">
                            <MoreHorizontal size={20} />
                          </button>
                        </div>

                        <p>{project.description}</p>

                        <span className="project-category">
                          {project.category}
                        </span>

                        <div className="project-card-footer">
                          <div className="project-members">
                            {project.members.map((member, index) => (
                              <span key={index}>{member}</span>
                            ))}
                          </div>

                          <Link to={`/project/${project.id}`}>
                            Open Project
                            <ArrowUpRight size={14} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* ACTIVITY SECTION */}

            <div className="dashboard-activity">
              <div className="content-heading">
                <div>
                  <h2>Recent Activity</h2>
                  <p>Latest team updates.</p>
                </div>
              </div>

              <div className="activity-list">
                {activities.length === 0 ? (
                  <p>No recent activity available.</p>
                ) : (
                  activities.map((activity, index) => (
                    <div className="activity-item" key={index}>
                      <div className="activity-icon">
                        <Activity size={18} />
                      </div>

                      <div className="activity-details">
                        <p>
                          <strong>{activity.name}</strong> {activity.action}
                        </p>

                        <span>{activity.target}</span>

                        <small>
                          <Clock size={12} />
                          {new Date(activity.createdAt).toLocaleString()}
                        </small>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="dashboard-tip">
                <div className="tip-icon">
                  <Sparkles size={20} />
                </div>

                <h3>AI Productivity Tip</h3>

                <p>
                  Use Gemini AI to explain your code and generate project
                  documentation faster.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

/* Reusable Statistics Card */

function StatCard({ icon, title, value, change, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>

      <p>{title}</p>

      <h2>{value}</h2>

      <span>{change}</span>
    </div>
  );
}

export default Dashboard;
