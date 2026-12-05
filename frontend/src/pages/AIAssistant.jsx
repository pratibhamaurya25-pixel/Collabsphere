import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

import "../styles/AIAssistant.css";
import "../components/DashboardSidebar.css";

import {
  Sparkles,
  Settings,
  LogOut,
  Code2,
  FileText,
  BookOpen,
  Copy,
  LayoutDashboard,
  FolderKanban,
  Send,
  RotateCcw,
} from "lucide-react";

function AIAssistant() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Logout handler
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const [activeTool, setActiveTool] = useState("explain");
  const [input, setInput] = useState("");
  const [projectName, setProjectName] = useState("");
  const [response, setResponse] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [projectsLoading, setProjectsLoading] = useState(true);

  // Fetch user's projects
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const result = await API.get("/projects");
        setProjects(result.data.projects);
      } catch (error) {
        console.error("Fetch Projects Error:", error);
        setMessage("Unable to load your projects.");
      } finally {
        setProjectsLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const tools = [
    {
      id: "explain",
      title: "Explain Code",
      description: "Understand code in simple language.",
      icon: Code2,
    },
    {
      id: "docs",
      title: "Generate Documentation",
      description: "Create documentation from your code.",
      icon: FileText,
    },
    {
      id: "readme",
      title: "README Generator",
      description: "Generate a README for your project.",
      icon: BookOpen,
    },
  ];

  const handleGenerate = async () => {
    if (!input.trim()) {
      setMessage("Please enter some code or text first.");
      setResponse("");
      return;
    }

    if (activeTool === "readme" && !selectedProjectId) {
      setMessage("Please select a project.");
      setResponse("");
      return;
    }

    try {
      setLoading(true);
      setMessage("Generating response with Gemini AI...");
      setResponse("");

      let result;

      if (activeTool === "explain") {
        result = await API.post("/gemini/explain", {
          text: input,
        });
      } else if (activeTool === "docs") {
        result = await API.post("/gemini/docs", {
          code: input,
          language: "Not specified",
        });
      } else if (activeTool === "readme") {
        const selectedProject = projects.find(
          (project) => project._id === selectedProjectId,
        );

        result = await API.post("/gemini/readme", {
          projectName,
          description: input,
          technologies:
            selectedProject?.technologies?.join(", ") || "Not specified",
        });

        // Save generated README in MongoDB
        await API.put(`/projects/${selectedProjectId}`, {
          name: selectedProject.name,
          description: selectedProject.description,
          technologies: selectedProject.technologies,
          visibility: selectedProject.visibility,
          readme: result.data.result,
        });
      }

      setResponse(result.data.result);
      setMessage("Gemini response generated successfully!");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!response) return;

    try {
      await navigator.clipboard.writeText(response);
      setMessage("Response copied!");
    } catch {
      setMessage("Unable to copy the response.");
    }
  };

  const resetForm = () => {
    setInput("");
    setProjectName("");
    setSelectedProjectId("");
    setResponse("");
    setMessage("");
  };

  const selectedTool = tools.find((tool) => tool.id === activeTool);

  return (
    <div className="ai-dashboard-page">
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

      <main className="ai-dashboard-main">
        <header className="ai-dashboard-header">
          <div>
            <p className="ai-eyebrow">AI POWERED WORKSPACE</p>
            <h1>AI Assistant</h1>
            <p>Use AI to understand code and create documentation.</p>
          </div>

          <div className="ai-header-badge">
            <Sparkles size={16} />
            Gemini AI
          </div>
        </header>

        <section className="ai-welcome-card">
          <div className="ai-welcome-icon">
            <Sparkles size={30} />
          </div>

          <div>
            <h2>Your AI Development Assistant</h2>
            <p>
              Get help understanding code, writing documentation, and organizing
              your development work.
            </p>
          </div>
        </section>

        <section className="ai-tools-section">
          <h2>Choose an AI Tool</h2>
          <p>Select what you want the AI assistant to do.</p>

          <div className="ai-tools-grid">
            {tools.map((tool) => {
              const Icon = tool.icon;

              return (
                <button
                  key={tool.id}
                  className={`ai-tool-card ${
                    activeTool === tool.id ? "active" : ""
                  }`}
                  onClick={() => {
                    setActiveTool(tool.id);
                    setResponse("");
                    setMessage("");
                  }}
                >
                  <div className="ai-tool-icon">
                    <Icon size={22} />
                  </div>

                  <h3>{tool.title}</h3>
                  <p>{tool.description}</p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="ai-workspace-card">
          <div className="ai-workspace-heading">
            <div>
              <h2>{selectedTool.title}</h2>
              <p>{selectedTool.description}</p>
            </div>

            <button className="ai-reset-btn" onClick={resetForm}>
              <RotateCcw size={16} />
              Reset
            </button>
          </div>

          {activeTool === "readme" && (
            <>
              <div className="ai-form-group">
                <label>Select Existing Project</label>

                <select
                  value={selectedProjectId}
                  onChange={(e) => {
                    const projectId = e.target.value;
                    setSelectedProjectId(projectId);

                    const selectedProject = projects.find(
                      (project) => project._id === projectId,
                    );

                    if (selectedProject) {
                      setProjectName(selectedProject.name);
                      setInput(selectedProject.description);
                    } else {
                      setProjectName("");
                      setInput("");
                    }
                  }}
                  disabled={projectsLoading}
                >
                  <option value="">
                    {projectsLoading
                      ? "Loading projects..."
                      : "Choose a project"}
                  </option>

                  {projects.map((project) => (
                    <option key={project._id} value={project._id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="ai-form-group">
                <label>Project Name</label>

                <input
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="Enter your project name"
                />
              </div>
            </>
          )}

          <div className="ai-form-group">
            <label>
              {activeTool === "explain"
                ? "Paste your code"
                : activeTool === "docs"
                  ? "Paste code or project details"
                  : "Describe your project"}
            </label>

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                activeTool === "explain"
                  ? "Paste your JavaScript, React, Python or other code here..."
                  : activeTool === "docs"
                    ? "Paste your code or explain the functionality..."
                    : "Describe your project, features and technologies..."
              }
              rows={9}
            />
          </div>

          {message && <div className="ai-message">{message}</div>}

          <div className="ai-workspace-actions">
            <button
              className="ai-generate-btn"
              onClick={handleGenerate}
              disabled={loading}
            >
              <Sparkles size={18} />
              {loading ? "Generating..." : "Generate with AI"}
              <Send size={16} />
            </button>
          </div>

          {response && (
            <div className="ai-response">
              <div className="ai-response-heading">
                <h3>AI Response</h3>

                <button onClick={handleCopy}>
                  <Copy size={16} />
                  Copy
                </button>
              </div>

              <div className="ai-response-content">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {response}
                </ReactMarkdown>
              </div>
            </div>
          )}
        </section>

        <div className="ai-disclaimer">
          <Sparkles size={16} />
          AI generation will work after connecting the Gemini API to your
          backend.
        </div>
      </main>
    </div>
  );
}

export default AIAssistant;
