
import "../styles/Team.css";
import "../components/DashboardSidebar.css";

import { useState, useEffect } from "react";
import { NavLink, useParams, useNavigate } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

import {
  Code2,
  Users,
  UserPlus,
  Search,
  Mail,
  Shield,
  MoreHorizontal,
  Trash2,
  X,
  LayoutDashboard,
  FolderKanban,
  Sparkles,
  Settings,
  LogOut,
} from "lucide-react";

function Team() {
  const { id } = useParams();

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // States
  const [members, setMembers] = useState([]);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(Boolean(id));

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [showInvite, setShowInvite] = useState(false);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [menuMember, setMenuMember] = useState(null);

  // FETCH PROJECT AND TEAM MEMBERS
  useEffect(() => {
    const fetchProjectMembers = async () => {
      try {
        setLoading(true);
        setMessage("");

        const response = await API.get(`/projects/${id}`);

        const projectData = response.data.project;

        setProject(projectData);

        const owner = projectData.owner
          ? {
              ...projectData.owner,
              role: "Owner",
            }
          : null;

        const teamMembers = [
          ...(owner ? [owner] : []),
          ...(projectData.members || []).map((member) => ({
            ...member,
            role: "Member",
          })),
        ];

        setMembers(teamMembers);
      } catch (error) {
        console.error("Fetch Team Members Error:", error);

        setMessage(
          error.response?.data?.message ||
            "Unable to fetch team members."
        );
      } finally {
        setLoading(false);
      }
    };

    // Fetch only when a project ID exists.
    // No else block needed because initial states are already empty.
    if (id) {
      fetchProjectMembers();
    }
  }, [id]);

  // INVITE MEMBER
  const inviteMember = async (event) => {
    event.preventDefault();

    if (!id) {
      setMessage("Please open a project before inviting members.");
      return;
    }

    if (!email.trim()) {
      setMessage("Please enter an email address.");
      return;
    }

    try {
      const response = await API.post(`/projects/${id}/members`, {
        email: email.trim(),
      });

      const newMember = {
        ...response.data.member,
        role: "Member",
      };

      setMembers((previous) => [...previous, newMember]);

      setEmail("");
      setShowInvite(false);

      setMessage(
        response.data.message || "Member invited successfully!"
      );
    } catch (error) {
      console.error("Invite Member Error:", error);

      setMessage(
        error.response?.data?.message || "Unable to invite member."
      );
    }
  };

  // REMOVE MEMBER
  const removeMember = async (memberId) => {
    if (!id) return;

    const member = members.find(
      (item) => item._id === memberId
    );

    if (member?.role === "Owner") {
      setMessage("The project owner cannot be removed.");
      return;
    }

    const confirmRemove = window.confirm(
      "Are you sure you want to remove this member?"
    );

    if (!confirmRemove) return;

    try {
      await API.delete(`/projects/${id}/members/${memberId}`);

      setMembers((previous) =>
        previous.filter((member) => member._id !== memberId)
      );

      setMenuMember(null);
      setMessage("Member removed successfully!");
    } catch (error) {
      console.error("Remove Member Error:", error);

      setMessage(
        error.response?.data?.message || "Unable to remove member."
      );
    }
  };

  // SEARCH AND FILTER MEMBERS
  const filteredMembers = members.filter((member) => {
    const memberName = member.fullName || "";
    const memberEmail = member.email || "";

    const matchesSearch =
      memberName.toLowerCase().includes(search.toLowerCase()) ||
      memberEmail.toLowerCase().includes(search.toLowerCase());

    const matchesRole =
      filter === "All" || member.role === filter;

    return matchesSearch && matchesRole;
  });

  return (
    <div className="team-page">
      {/* SIDEBAR */}
      <aside className="dashboard-sidebar">
        <NavLink to="/" className="dashboard-logo">
          <div className="dashboard-logo-icon">
            <Code2 size={22} />
          </div>

          <span>
            Collab<span>Sphere</span>
          </span>
        </NavLink>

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
            to={id ? `/project/${id}/team` : "/team"}
            className={({ isActive }) =>
              isActive ? "sidebar-link selected" : "sidebar-link"
            }
          >
            <Users size={19} />
            Team Members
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
      <main className="team-main">
        {/* HEADER */}
        <header className="team-header">
          <div>
            <p className="team-breadcrumb">
              {project?.name || "Workspace"} / Team
            </p>

            <h1>Team Management</h1>

            <p className="team-subtitle">
              {id
                ? "Manage the members working on this project."
                : "Open a project to view and manage its team members."}
            </p>
          </div>

          {id && (
            <button
              className="team-invite-btn"
              onClick={() => {
                setShowInvite(true);
                setMessage("");
              }}
            >
              <UserPlus size={18} />
              Invite Member
            </button>
          )}
        </header>

        {/* MESSAGE */}
        {message && (
          <p className="team-message">{message}</p>
        )}

        {/* GLOBAL TEAM PAGE */}
        {!id ? (
          <section className="team-container">
            <div className="team-empty">
              <FolderKanban size={40} />

              <h3>Select a Project</h3>

              <p>
                To view team members, first open one of your projects.
              </p>

              <button
                className="team-invite-btn"
                onClick={() => navigate("/projects")}
              >
                <FolderKanban size={18} />
                View Projects
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* STATISTICS */}
            <section className="team-stats">
              <div className="team-stat-card">
                <Users size={22} />

                <div>
                  <h2>{members.length}</h2>
                  <p>Total Members</p>
                </div>
              </div>

              <div className="team-stat-card">
                <Shield size={22} />

                <div>
                  <h2>
                    {members.filter(
                      (member) => member.role === "Owner"
                    ).length}
                  </h2>
                  <p>Owners</p>
                </div>
              </div>

              <div className="team-stat-card">
                <Users size={22} />

                <div>
                  <h2>
                    {members.filter(
                      (member) => member.role === "Member"
                    ).length}
                  </h2>
                  <p>Members</p>
                </div>
              </div>
            </section>

            {/* SEARCH AND FILTER */}
            <div className="team-toolbar">
              <div className="team-search">
                <Search size={18} />

                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="All">All Roles</option>
                <option value="Owner">Owner</option>
                <option value="Member">Member</option>
              </select>
            </div>

            {/* MEMBERS */}
            <section className="team-container">
              {loading ? (
                <p>Loading team members...</p>
              ) : (
                <>
                  <div className="team-section-heading">
                    <h2>Project Members</h2>
                    <span>{filteredMembers.length} people</span>
                  </div>

                  {filteredMembers.length === 0 ? (
                    <div className="team-empty">
                      <Users size={40} />
                      <h3>No members found</h3>
                      <p>
                        Try another search or filter.
                      </p>
                    </div>
                  ) : (
                    <div className="team-list">
                      {filteredMembers.map((member) => (
                        <div
                          className="team-member"
                          key={member._id}
                        >
                          {/* MEMBER AVATAR */}
                          <div className="team-avatar">
                            {(member.fullName || member.email || "U")
                              .split(" ")
                              .map((word) => word[0])
                              .join("")
                              .toUpperCase()
                              .slice(0, 2)}
                          </div>

                          {/* MEMBER DETAILS */}
                          <div className="team-member-info">
                            <h3>
                              {member.fullName || "Unknown User"}
                            </h3>

                            <p>
                              <Mail size={13} />
                              {member.email}
                            </p>
                          </div>

                          {/* MEMBER ROLE */}
                          <span
                            className={`team-role ${(member.role || "Member").toLowerCase()}`}
                          >
                            {member.role || "Member"}
                          </span>

                          {/* MEMBER MENU */}
                          <div className="team-member-menu">
                            <button
                              className="team-menu-btn"
                              onClick={() =>
                                setMenuMember(
                                  menuMember === member._id
                                    ? null
                                    : member._id
                                )
                              }
                              title="Member options"
                            >
                              <MoreHorizontal size={21} />
                            </button>

                            {menuMember === member._id && (
                              <div className="team-dropdown">
                                {member.role !== "Owner" ? (
                                  <button
                                    className="remove"
                                    onClick={() =>
                                      removeMember(member._id)
                                    }
                                  >
                                    <Trash2 size={15} />
                                    Remove Member
                                  </button>
                                ) : (
                                  <p>Project Owner</p>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </section>
          </>
        )}

        {/* INVITE MEMBER MODAL */}
        {showInvite && id && (
          <div className="team-modal-overlay">
            <div className="team-modal">
              <div className="team-modal-header">
                <div>
                  <h2>Invite Team Member</h2>
                  <p>Add someone to your project.</p>
                </div>

                <button onClick={() => setShowInvite(false)}>
                  <X size={21} />
                </button>
              </div>

              <form onSubmit={inviteMember}>
                <label>Email Address</label>

                <input
                  type="email"
                  placeholder="example@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <div className="team-modal-actions">
                  <button
                    type="button"
                    className="team-cancel-btn"
                    onClick={() => setShowInvite(false)}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="team-submit-btn"
                  >
                    <UserPlus size={16} />
                    Add Member
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Team;
