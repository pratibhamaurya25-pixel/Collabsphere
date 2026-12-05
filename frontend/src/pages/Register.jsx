import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import "../styles/Register.css";

import {
  Code2,
  Eye,
  EyeOff,
  User,
  Mail,
  Lock,
  ArrowRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });

    setError("");
    setSuccess("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const { fullName, email, password, confirmPassword } = formData;

    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      setError("Please fill in all fields.");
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

    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      setError("Use uppercase, lowercase and a number in your password.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await API.post("/auth/register", {
        fullName,
        email,
        password,
        confirmPassword,
      });
      setSuccess(response.data.message || "Account created successfully");

      setFormData({
        fullName: "",
        email: "",
        password: "",
        confirmPassword: "",
      });

      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Registration error:", error);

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
            BUILD SOMETHING AMAZING
          </div>

          <h1>
            Great ideas
            <br />
            deserve great
            <br />
            <span>collaboration.</span>
          </h1>

          <p>
            Join a workspace where developers create projects, share knowledge
            and build amazing things together.
          </p>

          <div className="auth-benefits">
            <div>
              <CheckCircle2 />
              Organize all your projects
            </div>

            <div>
              <CheckCircle2 />
              Collaborate with your team
            </div>

            <div>
              <CheckCircle2 />
              Build faster with AI assistance
            </div>
          </div>
        </div>

        <div className="auth-brand-footer">
          © 2026 CollabSphere. Built for developers.
        </div>
      </div>

      {/* RIGHT REGISTER FORM */}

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
            <span className="auth-step">GET STARTED FOR FREE</span>

            <h2>Create your account</h2>

            <p>Start collaborating with your team today.</p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* NAME */}

            <div className="auth-input-group">
              <label>Full Name</label>

              <div className="auth-input-wrapper">
                <User size={18} />

                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* EMAIL */}

            <div className="auth-input-group">
              <label>Email Address</label>

              <div className="auth-input-wrapper">
                <Mail size={18} />

                <input
                  type="email"
                  name="email"
                  placeholder="collabsphere@gmail.com"
                  value={formData.email}
                  onChange={handleChange}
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
                  name="password"
                  placeholder="Create a strong password : Collabsphere@1234"
                  value={formData.password}
                  onChange={handleChange}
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

              <small className="auth-hint">
                Minimum 8 characters, including uppercase, lowercase and a
                number.
              </small>
            </div>

            {/* CONFIRM PASSWORD */}

            <div className="auth-input-group">
              <label>Confirm Password</label>

              <div className="auth-input-wrapper">
                <Lock size={18} />

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>

            {/* ERROR AND SUCCESS */}

            {error && <div className="auth-message error-message">{error}</div>}

            {success && (
              <div className="auth-message success-message">{success}</div>
            )}

            {/* SUBMIT */}

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="auth-switch">
            Already have an account?
            <Link to="/login"> Sign in</Link>
          </div>

          <p className="auth-terms">
            By creating an account, you agree to our
            <span> Terms of Service </span>
            and
            <span> Privacy Policy.</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
