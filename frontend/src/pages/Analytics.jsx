
import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../services/api";

import "../styles/Analytics.css";

import {
  ArrowLeft,
  FolderKanban,
  Users,
  FileText,
  Code2,
  Activity,
  TrendingUp,
  CalendarDays,
} from "lucide-react";

function Analytics() {
  const { id } = useParams();

  const [period, setPeriod] = useState("This Month");
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Workspace-wide statistics
  const [workspaceStats, setWorkspaceStats] = useState({
    totalProjects: 0,
    teamMembers: 0,
    totalNotes: 0,
    totalFiles: 0,
  });

  useEffect(() => {
    // Fetch workspace-wide analytics
    const fetchWorkspaceAnalytics = async () => {
      try {
        const response = await API.get("/analytics/dashboard");

        setWorkspaceStats(
          response.data.stats || {
            totalProjects: 0,
            teamMembers: 0,
            totalNotes: 0,
            totalFiles: 0,
          }
        );
      } catch (err) {
        console.error("Workspace analytics error:", err);
      }
    };

    // Fetch selected project's analytics
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(
          `/projects/${id}/analytics`,
          {
            params: { period },
          }
        );

        setAnalytics(response.data);
      } catch (err) {
        console.error("Analytics fetch error:", err);

        setError(
          err.response?.data?.message ||
            "Failed to load analytics"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchWorkspaceAnalytics();

    if (id) {
      fetchAnalytics();
    }
  }, [id, period]);

  // Project-wise statistics
  const stats = [
    {
      title: "Team Members",
      value: analytics?.stats?.teamMembers ?? 0,
      icon: Users,
      change: "Project team",
    },
    {
      title: "Notes Created",
      value: analytics?.stats?.notesCreated ?? 0,
      icon: FileText,
      change: period,
    },
    {
      title: "Files Uploaded",
      value: analytics?.stats?.filesUploaded ?? 0,
      icon: Code2,
      change: period,
    },
    {
      title: "Activities",
      value: analytics?.stats?.activities ?? 0,
      icon: Activity,
      change: period,
    },
  ];

  // Workspace-wide statistics
  const workspaceCards = [
    {
      title: "Total Projects",
      value: workspaceStats.totalProjects ?? 0,
      icon: FolderKanban,
    },
    {
      title: "Team Members",
      value: workspaceStats.teamMembers ?? 0,
      icon: Users,
    },
    {
      title: "Total Notes",
      value: workspaceStats.totalNotes ?? 0,
      icon: FileText,
    },
    {
      title: "Total Files",
      value: workspaceStats.totalFiles ?? 0,
      icon: Code2,
    },
  ];

  const contributions = analytics?.contributions || [];
  const activities = analytics?.recentActivities || [];

  const totalContributions = contributions.reduce(
    (sum, member) => sum + Number(member.total || 0),
    0
  );

  // Check for missing project ID
  if (!id) {
    return (
      <div className="analytics-page">
        <p>Project ID is missing.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="analytics-page">
        Loading analytics...
      </div>
    );
  }

  if (error) {
    return (
      <div className="analytics-page">
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="analytics-page">
      <aside className="analytics-sidebar">
        <Link to={`/project/${id}`} className="analytics-back">
          <ArrowLeft size={18} />
          Back to Project
        </Link>

        <div className="analytics-brand">
          <div className="analytics-brand-icon">
            <FolderKanban size={21} />
          </div>
          <span>CollabSphere</span>
        </div>

        <div className="analytics-sidebar-label">PROJECT</div>

        <Link
          to={`/project/${id}`}
          className="analytics-sidebar-link"
        >
          <FolderKanban size={18} />
          Overview
        </Link>

        <div className="analytics-sidebar-link active">
          <TrendingUp size={18} />
          Analytics
        </div>
      </aside>

      <main className="analytics-main">
        <div className="analytics-header">
          <div>
            <p className="analytics-eyebrow">
              PROJECT INSIGHTS
            </p>

            <h1>Analytics Dashboard</h1>

            <p className="analytics-subtitle">
              Track your workspace progress and project contributions.
            </p>
          </div>

          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="analytics-period"
          >
            <option>This Week</option>
            <option>This Month</option>
            <option>This Year</option>
          </select>
        </div>

        {/* Workspace Overview */}
        <section className="analytics-section">
          <div className="analytics-section-header">
            <div>
              <h2>Workspace Overview</h2>
              <p>
                Overall statistics across all your projects.
              </p>
            </div>

            <FolderKanban size={20} />
          </div>

          <div className="analytics-stats">
            {workspaceCards.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  className="analytics-stat-card"
                  key={stat.title}
                >
                  <div className="analytics-stat-top">
                    <span>{stat.title}</span>

                    <div className="analytics-stat-icon">
                      <Icon size={20} />
                    </div>
                  </div>

                  <h2>{stat.value}</h2>
                  <p>All projects</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Project-wise Statistics */}
        <section className="analytics-section">
          <div className="analytics-section-header">
            <div>
              <h2>Project Overview</h2>
              <p>
                Statistics for this selected project.
              </p>
            </div>

            <Activity size={20} />
          </div>

          <div className="analytics-stats">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  className="analytics-stat-card"
                  key={stat.title}
                >
                  <div className="analytics-stat-top">
                    <span>{stat.title}</span>

                    <div className="analytics-stat-icon">
                      <Icon size={20} />
                    </div>
                  </div>

                  <h2>{stat.value}</h2>
                  <p>{stat.change}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Team Contributions */}
        <section className="analytics-section">
          <div className="analytics-section-header">
            <div>
              <h2>Team Contributions</h2>
              <p>
                See how each member contributes to the project.
              </p>
            </div>

            <span className="analytics-total">
              {totalContributions} total contributions
            </span>
          </div>

          <div className="analytics-table-wrapper">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>MEMBER</th>
                  <th>ROLE</th>
                  <th>NOTES</th>
                  <th>FILES</th>
                  <th>TOTAL</th>
                </tr>
              </thead>

              <tbody>
                {contributions.length > 0 ? (
                  contributions.map((member, index) => {
                    const total = Number(member.total || 0);
                    const memberName = member.name || "User";

                    const avatarLetter = String(memberName)
                      .charAt(0)
                      .toUpperCase();

                    return (
                      <tr
                        key={member._id || `${memberName}-${index}`}
                      >
                        <td>
                          <div className="analytics-member">
                            <div className="analytics-avatar">
                              {avatarLetter}
                            </div>

                            <span>{memberName}</span>
                          </div>
                        </td>

                        <td>
                          <span className="analytics-role">
                            {member.role || "Member"}
                          </span>
                        </td>

                        <td>{member.notes ?? 0}</td>
                        <td>{member.files ?? 0}</td>

                        <td className="analytics-total-cell">
                          {total}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="5">
                      No contributions found yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recent Activity */}
        <section className="analytics-section">
          <div className="analytics-section-header">
            <div>
              <h2>Recent Activity</h2>
              <p>
                Latest updates from your project team.
              </p>
            </div>

            <CalendarDays size={20} />
          </div>

          <div className="analytics-activity-list">
            {activities.length > 0 ? (
              activities.map((item, index) => (
                <div
                  className="analytics-activity-item"
                  key={`${item.createdAt || "activity"}-${index}`}
                >
                  <div className="analytics-activity-icon">
                    <Activity size={17} />
                  </div>

                  <div className="analytics-activity-content">
                    <p>
                      <strong>{item.name || "User"}</strong>{" "}
                      {item.action || "performed an activity"}{" "}

                      {item.target && (
                        <strong>{item.target}</strong>
                      )}
                    </p>

                    <span>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleString("en-IN")
                        : ""}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p>No recent activity found.</p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Analytics;
