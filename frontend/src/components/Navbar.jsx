
import { Link } from "react-router-dom";
import {
  Code2,
  Menu,
  X,
  ArrowUpRight,
  Sun,
  Moon,
} from "lucide-react";
import { useState } from "react";
import { useTheme } from "../context/useTheme";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  // Get theme and toggle function from ThemeContext
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo">
        <div className="logo-icon">
          <Code2 size={23} />
        </div>

        <span>
          Collab<span className="logo-highlight">Sphere</span>
        </span>
      </Link>

      <div className={`nav-links ${menuOpen ? "active" : ""}`}>
        <a href="#features" onClick={() => setMenuOpen(false)}>
          Features
        </a>

        <a href="#how-it-works" onClick={() => setMenuOpen(false)}>
          How it works
        </a>

        <a href="#about" onClick={() => setMenuOpen(false)}>
          About
        </a>

        <div className="mobile-auth">
          <Link to="/login">Login</Link>

          <Link to="/register" className="nav-cta">
            Get Started <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>

      <div className="nav-actions">

        {/* Theme Toggle */}
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label="Toggle dark and light mode"
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        >
          {theme === "dark" ? (
            <Sun size={20} />
          ) : (
            <Moon size={20} />
          )}
        </button>

        <Link to="/login" className="nav-login">
          Login
        </Link>

        <Link to="/register" className="nav-cta">
          Get Started <ArrowUpRight size={16} />
        </Link>
      </div>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation"
      >
        {menuOpen ? <X /> : <Menu />}
      </button>
    </nav>
  );
}

export default Navbar;
