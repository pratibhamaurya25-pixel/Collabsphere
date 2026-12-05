import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/Home.css";

import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  FolderKanban,
  FileText,
  Sparkles,
  Users,
  CheckCircle2,
  Upload,
  Zap,
  Globe,
} from "lucide-react";

function Home() {
  return (
    <div className="home-page">
      <Navbar />

      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-glow"></div>

        <div className="hero-content">
          <div className="hero-badge">
            <Sparkles size={15} />
            AI-powered developer collaboration
          </div>

          <h1>
            Build Together.
            <br />
            <span>Grow Together.</span>
          </h1>

          <p className="hero-description">
            One workspace for your projects, code, documentation and team
            collaboration. Build amazing things together with the power of AI.
          </p>

          <div className="hero-buttons">
            <Link to="/register" className="primary-btn">
              Start Building Free
              <ArrowRight size={18} />
            </Link>

            <a href="#features" className="secondary-btn">
              Explore Features
            </a>
          </div>

          <div className="hero-trust">
            <CheckCircle2 size={17} />
            Everything your development team needs in one place
          </div>
        </div>

        {/* DASHBOARD PREVIEW */}

        <div className="hero-preview">
          <div className="preview-window">
            <div className="preview-topbar">
              <div className="window-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>

              <div className="preview-address">collabsphere.app/dashboard</div>

              <div className="preview-status">
                <span></span> Live
              </div>
            </div>

            <div className="preview-layout">
              <aside className="preview-sidebar">
                <div className="preview-brand">
                  <Code2 size={19} />
                  <span>CollabSphere</span>
                </div>

                <p className="preview-label">WORKSPACE</p>

                <div className="preview-nav active">
                  <FolderKanban size={16} />
                  Dashboard
                </div>

                <div className="preview-nav">
                  <FileText size={16} />
                  My Projects
                </div>

                <div className="preview-nav">
                  <Users size={16} />
                  Team
                </div>

                <div className="preview-nav">
                  <Sparkles size={16} />
                  AI Assistant
                </div>

                <div className="preview-user">
                  <div className="avatar">P</div>
                  <div>
                    <strong>Pratibha</strong>
                    <small>Developer</small>
                  </div>
                </div>
              </aside>

              <main className="preview-main">
                <div className="preview-heading">
                  <div>
                    <small>WORKSPACE / OVERVIEW</small>
                    <h3>Welcome back!</h3>
                    <p>Here's what's happening with your projects.</p>
                  </div>

                  <div className="preview-add">+ New Project</div>
                </div>

                <div className="preview-stats">
                  <div className="preview-stat">
                    <FolderKanban />
                    <small>Total Projects</small>
                    <strong>12</strong>
                    <span>+2 this month</span>
                  </div>

                  <div className="preview-stat">
                    <Users />
                    <small>Team Members</small>
                    <strong>08</strong>
                    <span>Across all projects</span>
                  </div>

                  <div className="preview-stat">
                    <FileText />
                    <small>Documentation</small>
                    <strong>24</strong>
                    <span>Notes created</span>
                  </div>
                </div>

                <div className="preview-project-heading">
                  <strong>Recent Projects</strong>
                  <span>View all →</span>
                </div>

                <div className="preview-project">
                  <div className="project-symbol purple">
                    <Code2 />
                  </div>
                  <div className="project-info">
                    <strong>CollabSphere</strong>
                    <small>AI Collaboration Platform</small>
                  </div>
                  <span className="project-tag">In Progress</span>
                </div>

                <div className="preview-project">
                  <div className="project-symbol blue">
                    <Globe />
                  </div>
                  <div className="project-info">
                    <strong>Web Development</strong>
                    <small>Frontend Development</small>
                  </div>
                  <span className="project-tag completed">Completed</span>
                </div>
              </main>
            </div>
          </div>

          <div className="floating-card floating-ai">
            <Sparkles size={18} />
            <div>
              <strong>AI Assistant</strong>
              <small>Documentation generated!</small>
            </div>
          </div>

          <div className="floating-card floating-team">
            <div className="mini-avatars">
              <span>P</span>
              <span>A</span>
              <span>R</span>
            </div>
            <div>
              <strong>Team collaboration</strong>
              <small>Everyone is connected</small>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}

      <section className="features-section" id="features">
        <div className="section-heading">
          <span className="section-tag">POWERFUL FEATURES</span>

          <h2>
            Everything you need to
            <br />
            <span>build better together.</span>
          </h2>

          <p>
            Stop switching between different tools. Bring your entire
            development workflow into one workspace.
          </p>
        </div>

        <div className="features-grid">
          <FeatureCard
            icon={<FolderKanban />}
            title="Project Management"
            description="Create projects, organize tasks and manage your entire development workflow."
            color="purple"
          />

          <FeatureCard
            icon={<FileText />}
            title="Markdown Notes"
            description="Write documentation, save ideas and organize project knowledge."
            color="blue"
          />

          <FeatureCard
            icon={<Sparkles />}
            title="Gemini AI Assistant"
            description="Explain code, improve documentation and generate README files with AI."
            color="pink"
          />

          <FeatureCard
            icon={<Upload />}
            title="File Sharing"
            description="Upload code files, share resources and preview files in your workspace."
            color="orange"
          />

          <FeatureCard
            icon={<Users />}
            title="Team Collaboration"
            description="Invite team members and work together on projects in one place."
            color="green"
          />

          <FeatureCard
            icon={<Zap />}
            title="Contribution Analytics"
            description="Track project activities, notes and contributions from every member."
            color="yellow"
          />
        </div>
      </section>

      {/* HOW IT WORKS */}

      <section className="how-section" id="how-it-works">
        <div className="section-heading">
          <span className="section-tag">SIMPLE WORKFLOW</span>

          <h2>
            Start collaborating in
            <br />
            <span>three simple steps.</span>
          </h2>
        </div>

        <div className="steps-grid">
          <StepCard
            number="01"
            icon={<Users />}
            title="Create your workspace"
            description="Register your account and create your development workspace."
          />

          <StepCard
            number="02"
            icon={<FolderKanban />}
            title="Build your projects"
            description="Create projects, invite teammates and organize your files and notes."
          />

          <StepCard
            number="03"
            icon={<Sparkles />}
            title="Collaborate with AI"
            description="Use Gemini AI to explain code and generate documentation."
          />
        </div>
      </section>

      {/* CTA SECTION */}

      <section className="cta-section" id="about">
        <div className="cta-content">
          <Sparkles size={28} />

          <h2>
            Great things happen
            <br />
            when developers collaborate.
          </h2>

          <p>
            Bring your ideas, code and team together. Start building something
            amazing today.
          </p>

          <Link to="/register" className="primary-btn">
            Get Started for Free
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>

      {/* FOOTER */}

      <footer className="footer">
        <div className="footer-brand">
          <div className="logo-icon">
            <Code2 size={21} />
          </div>

          <span>
            Collab<span className="logo-highlight">Sphere</span>
          </span>
        </div>

        <p>Built for developers. Powered by collaboration.</p>

        <div className="footer-links">
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>

        <div className="footer-bottom">
          © 2026 CollabSphere. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

/* Reusable Feature Card */

function FeatureCard({ icon, title, description, color }) {
  return (
    <div className="feature-card">
      <div className={`feature-icon ${color}`}>{icon}</div>

      <h3>{title}</h3>

      <p>{description}</p>

      <ArrowUpRight className="feature-arrow" size={19} />
    </div>
  );
}

/* Reusable Step Card */

function StepCard({ number, icon, title, description }) {
  return (
    <div className="step-card">
      <span className="step-number">{number}</span>

      <div className="step-icon">{icon}</div>

      <h3>{title}</h3>

      <p>{description}</p>
    </div>
  );
}

export default Home;
