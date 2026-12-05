import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import API from "../services/api";
import "../styles/Login.css";

import {
  Code2,
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/auth/login", {
        email,
        password,
      });

      const { token, user } = response.data;

      // Save user and token in AuthContext
      login(user, token);

      setSuccess("Login successful!");

      // Navigate to dashboard
      navigate("/dashboard");
    } catch (error) {
      console.error("Login error:", error);

      setError(
        error.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      {/* LEFT BRAND SECTION */}

      <div className="auth-brand-panel">
        <Link to="/" className="auth-logo">
          <div className="auth-logo-icon">
            <Code2 size={23} />
          </div>

          <span>
            Collab<span>Sphere</span>
          </span>
        </Link>

        <div className="auth-brand-content">
          <div className="auth-brand-badge">
            <Sparkles size={15} />
            YOUR WORKSPACE AWAITS
          </div>

          <h1>
            Welcome
            <br />
            back to your
            <br />
            <span>creative space.</span>
          </h1>

          <p>
            Pick up where you left off. Your projects, team and ideas are
            waiting for you.
          </p>

          <div className="auth-benefits">
            <div>
              <CheckCircle2 />
              Access your projects
            </div>

            <div>
              <CheckCircle2 />
              Connect with your team
            </div>

            <div>
              <CheckCircle2 />
              Continue building amazing things
            </div>
          </div>
        </div>

        <div className="auth-brand-footer">
          © 2026 CollabSphere. Built for developers.
        </div>
      </div>

      {/* RIGHT LOGIN FORM */}

      <div className="auth-form-panel">
        <div className="auth-form-container">
          <div className="auth-mobile-logo">
            <div className="auth-logo-icon">
              <Code2 size={23} />
            </div>

            <span>
              Collab<span>Sphere</span>
            </span>
          </div>

          <div className="auth-heading">
            <span className="auth-step">WELCOME BACK</span>

            <h2>Sign in to your account</h2>

            <p>Enter your details to access your workspace.</p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* EMAIL */}

            <div className="auth-input-group">
              <label>Email Address</label>

              <div className="auth-input-wrapper">
                <Mail size={18} />

                <input
                  type="email"
                  placeholder="collabsphere@gmail.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                    setSuccess("");
                  }}
                />
              </div>
            </div>

            {/* PASSWORD */}

            <div className="auth-input-group">
              <label>Password</label>

              <div className="auth-input-wrapper">
                <Lock size={18} />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Collabsphere@1234"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                    setSuccess("");
                  }}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>

            {/* REMEMBER ME */}

            <div className="login-options">
              <label className="remember-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                Remember me
              </label>

              <span className="forgot-password">Forgot password?</span>
            </div>

            {/* MESSAGES */}

            {error && <div className="auth-message error-message">{error}</div>}

            {success && (
              <div className="auth-message success-message">{success}</div>
            )}

            {/* LOGIN BUTTON */}

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="auth-switch">
            Don't have an account?
            <Link to="/register"> Create Account</Link>
          </div>

          <p className="auth-terms">
            Secure workspace for your projects and collaboration.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
