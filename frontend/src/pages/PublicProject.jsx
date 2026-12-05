import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../services/api";
import "../styles/PublicProject.css";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  FolderKanban,
  CalendarDays,
  Globe,
  ArrowUpRight,
  Sparkles,
  Eye,
  FileText,
} from "lucide-react";

function PublicProject() {
  const { id: shareId } = useParams();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch shared project from backend
  useEffect(() => {
    const fetchPublicProject = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(`/projects/public/${shareId}`);

        setProject(response.data.project);
      } catch (error) {
        console.error("Fetch Public Project Error:", error);

        setError(
          error.response?.data?.message ||
            "Unable to load this shared project.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchPublicProject();
  }, [shareId]);

  // Loading state
  if (loading) {
    return (
      <div className="public-project-page">
        <p>Loading shared project...</p>
      </div>
    );
  }

  // Error state
  if (error || !project) {
    return (
      <div className="public-project-page">
        <h2>Project Not Available</h2>
        <p>{error || "This shared project could not be found."}</p>
        <Link to="/">Visit CollabSphere</Link>
      </div>
    );
  }

  return (
    <div className="public-project-page">
      <nav className="public-navbar">
        <Link to="/" className="public-brand">
          <div className="public-brand-icon">
            <FolderKanban size={21} />
          </div>
          <span>CollabSphere</span>
        </Link>

        <div className="public-nav-right">
          <span className="public-view-label">
            <Eye size={15} />
            Public View
          </span>

          <Link to="/" className="public-nav-button">
            Visit CollabSphere
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </nav>

      <main className="public-project-main">
        <div className="public-project-breadcrumb">
          <Globe size={15} />
          Public Project
        </div>

        <section className="public-hero">
          <div className="public-hero-icon">
            <FolderKanban size={32} />
          </div>

          <div className="public-hero-content">
            <div className="public-project-status">
              <span className="public-status-dot"></span>
              Public Project
            </div>

            <h1>{project.name}</h1>

            <p>{project.description}</p>

            <div className="public-project-meta">
              <span>Owned by {project.owner?.fullName || "Unknown"}</span>

              <span>
                <CalendarDays size={15} />
                Created{" "}
                {new Date(project.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
        </section>

        <section className="public-section">
          <div className="public-section-heading">
            <div>
              <h2>About this Project</h2>
              <p>Learn more about this project.</p>
            </div>

            <Sparkles size={21} />
          </div>

          <p className="public-about-text">{project.description}</p>

          <h3 className="public-subheading">Technologies Used</h3>

          <div className="public-tech-list">
            {project.technologies?.map((tech) => (
              <span key={tech}>{tech}</span>
            ))}
          </div>
        </section>

                {/* Public README Section */}
        {project.readme && (
          <section className="public-section">
            <div className="public-section-heading">
              <div>
                <h2>Project README</h2>
                <p>
                  Documentation and setup instructions for this project.
                </p>
              </div>

              <FileText size={21} />
            </div>

            <div className="public-readme-content">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {project.readme}
              </ReactMarkdown>
            </div>
          </section>
        )}

        <footer className="public-footer">
          <div className="public-brand">
            <div className="public-brand-icon">
              <FolderKanban size={19} />
            </div>

            <span>CollabSphere</span>
          </div>

          <p>Built for developers who build together.</p>

        </footer>
      </main>
    </div>
  );
}

export default PublicProject;
