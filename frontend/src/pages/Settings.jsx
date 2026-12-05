
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import "../styles/Settings.css";
import "../components/DashboardSidebar.css";

import {
  LayoutDashboard,
  FolderKanban,
  Sparkles,
  Settings as SettingsIcon,
  LogOut,
  Code2,
  User,
  Bell,
  Shield,
  Save,
} from "lucide-react";

// Get saved profile from localStorage
const getSavedProfile = () => {
  try {
    return JSON.parse(
      localStorage.getItem("collabsphere-profile") || "null"
    ) || {};
  } catch {
    return {};
  }
};

// Get saved notifications from localStorage
const getSavedNotifications = () => {
  try {
    const saved = JSON.parse(
      localStorage.getItem("collabsphere-notifications") || "null"
    );

    return {
      projectUpdates: true,
      teamInvitations: true,
      emailNotifications: false,
      aiSuggestions: true,
      ...saved,
    };
  } catch {
    return {
      projectUpdates: true,
      teamInvitations: true,
      emailNotifications: false,
      aiSuggestions: true,
    };
  }
};

function Settings() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Logout handler
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const [activeTab, setActiveTab] = useState("profile");

  // Profile state
  const [profile, setProfile] = useState(() => getSavedProfile());

  // Logged-in user's details with saved profile values
  const profileName = profile.name ?? user?.fullName ?? "";
  const profileEmail = profile.email ?? user?.email ?? "";

  // Notification state
  const [notifications, setNotifications] = useState(
    () => getSavedNotifications()
  );

  const [message, setMessage] = useState("");

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Security", icon: Shield },
  ];

  // Handle profile input changes
  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));

    setMessage("");
  };

  // Save profile and notification settings
  const handleSave = () => {
    const updatedProfile = {
      ...profile,
      name: profileName,
      email: profileEmail,
    };

    localStorage.setItem(
      "collabsphere-profile",
      JSON.stringify(updatedProfile)
    );

    localStorage.setItem(
      "collabsphere-notifications",
      JSON.stringify(notifications)
    );

    setMessage("Your settings have been saved successfully!");
  };

  // Toggle notifications
  const toggleNotification = (key) => {
    setNotifications((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));

    setMessage("");
  };

  return (
    <div className="settings-page">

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

          <Link to="/projects" className="sidebar-link">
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

          <Link to="/settings" className="sidebar-link selected">
            <SettingsIcon size={19} />
            Settings
          </Link>
        </div>

        <div className="sidebar-bottom">

          {/* LOGGED-IN USER PROFILE */}
          <div className="sidebar-user">

            <div className="user-avatar">
              {profileName.charAt(0).toUpperCase() || "U"}
            </div>

            <div>
              <strong>{profileName || "User"}</strong>
              <small>{profileEmail}</small>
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

      {/* MAIN SETTINGS CONTENT */}
      <main className="settings-main">

        <header className="settings-header">
          <div>
            <p className="settings-eyebrow">PREFERENCES</p>
            <h1>Settings</h1>
            <p>Manage your account and application preferences.</p>
          </div>
        </header>

        <div className="settings-container">

          {/* HORIZONTAL TABS */}
          <nav className="settings-tabs">

            {tabs.map((tab) => {
              const Icon = tab.icon;

              return (
                <button
                  key={tab.id}
                  className={
                    activeTab === tab.id
                      ? "settings-tab active"
                      : "settings-tab"
                  }
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMessage("");
                  }}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}

          </nav>

          {/* SETTINGS CONTENT */}
          <section className="settings-content">

            {/* PROFILE TAB */}
            {activeTab === "profile" && (
              <>

                <div className="settings-section-heading">
                  <h2>Profile Information</h2>
                  <p>Update your personal information.</p>
                </div>

                <div className="settings-profile-avatar">

                  <div className="settings-avatar">
                    {profileName.charAt(0).toUpperCase() || "U"}
                  </div>

                  <div>
                    <strong>{profileName}</strong>
                    <p>{profile.role || "Developer"}</p>
                  </div>

                </div>

                <div className="settings-form-group">
                  <label>Full Name</label>

                  <input
                    type="text"
                    name="name"
                    value={profileName}
                    onChange={handleProfileChange}
                    placeholder="Enter your name"
                  />
                </div>

                <div className="settings-form-group">
                  <label>Email Address</label>

                  <input
                    type="email"
                    name="email"
                    value={profileEmail}
                    onChange={handleProfileChange}
                    placeholder="Enter your email"
                  />
                </div>

                <div className="settings-form-group">
                  <label>Role</label>

                  <input
                    type="text"
                    name="role"
                    value={profile.role || ""}
                    onChange={handleProfileChange}
                    placeholder="Your role"
                  />
                </div>

                <div className="settings-form-group">
                  <label>About You</label>

                  <textarea
                    name="bio"
                    value={profile.bio || ""}
                    onChange={handleProfileChange}
                    rows={4}
                    placeholder="Write something about yourself"
                  />
                </div>

                <button
                  className="settings-save-btn"
                  onClick={handleSave}
                >
                  <Save size={17} />
                  Save Changes
                </button>

              </>
            )}

            {/* NOTIFICATIONS TAB */}
            {activeTab === "notifications" && (
              <>

                <div className="settings-section-heading">
                  <h2>Notification Preferences</h2>
                  <p>Choose which notifications you want to receive.</p>
                </div>

                <NotificationRow
                  title="Project Updates"
                  description="Get notified when project information changes."
                  checked={notifications.projectUpdates}
                  onChange={() => toggleNotification("projectUpdates")}
                />

                <NotificationRow
                  title="Team Invitations"
                  description="Receive notifications about team invitations."
                  checked={notifications.teamInvitations}
                  onChange={() => toggleNotification("teamInvitations")}
                />

                <NotificationRow
                  title="Email Notifications"
                  description="Receive updates through email."
                  checked={notifications.emailNotifications}
                  onChange={() => toggleNotification("emailNotifications")}
                />

                <NotificationRow
                  title="AI Suggestions"
                  description="Receive helpful AI suggestions."
                  checked={notifications.aiSuggestions}
                  onChange={() => toggleNotification("aiSuggestions")}
                />

                <button
                  className="settings-save-btn"
                  onClick={handleSave}
                >
                  <Save size={17} />
                  Save Preferences
                </button>

              </>
            )}

            {/* SECURITY TAB */}
            {activeTab === "security" && (
              <>

                <div className="settings-section-heading">
                  <h2>Security</h2>
                  <p>Manage your account security.</p>
                </div>

                <div className="settings-security-card">
                  <Shield size={25} />

                  <div>
                    <h3>Password Management</h3>
                    <p>
                      Password updates will be available after connecting
                      the authentication backend.
                    </p>
                  </div>
                </div>

                <div className="settings-security-card">
                  <User size={25} />

                  <div>
                    <h3>Account Protection</h3>
                    <p>
                      Secure login and account verification will be managed
                      by the backend.
                    </p>
                  </div>
                </div>

              </>
            )}

            {/* SUCCESS MESSAGE */}
            {message && (
              <div className="settings-message">
                {message}
              </div>
            )}

          </section>
        </div>
      </main>
    </div>
  );
}

// Notification Toggle Component
function NotificationRow({
  title,
  description,
  checked,
  onChange,
}) {
  return (
    <div className="settings-notification-row">

      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        className={checked ? "settings-toggle on" : "settings-toggle"}
        onClick={onChange}
      >
        <span />
      </button>

    </div>
  );
}

export default Settings;
