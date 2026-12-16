/**
 * Component: Register
 * Description: Renders the Patient self-registration form.
 */

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api";

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "Patient",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const res = await API.post("/register", formData);
      if (res.data.success) {
        setSuccess("Registration successful! Redirecting to login...");
        setTimeout(() => navigate("/login"), 1600);
      } else {
        setError(res.data.message || "Registration failed");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <Link
            to="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "54px",
              height: "54px",
              borderRadius: "15px",
              background: "var(--success-gradient)",
              color: "white",
              fontSize: "1.5rem",
              marginBottom: "0.75rem",
              boxShadow: "0 8px 20px rgba(16, 185, 129, 0.35)",
            }}
            title="Back to Home"
          >
            <i className="fas fa-user-plus"></i>
          </Link>
          <h2>Create Patient Account</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
            Register as a Patient on MediScript
          </p>
        </div>

        {error && (
          <div
            style={{
              padding: "0.75rem 1rem",
              background: "#fef2f2",
              color: "#991b1b",
              border: "1px solid #fecaca",
              borderRadius: "var(--radius-lg)",
              marginBottom: "1rem",
              fontSize: "0.88rem",
              fontWeight: "500",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <i className="fas fa-exclamation-circle"></i>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div
            style={{
              padding: "0.75rem 1rem",
              background: "#f0fdf4",
              color: "#166534",
              border: "1px solid #bbf7d0",
              borderRadius: "var(--radius-lg)",
              marginBottom: "1rem",
              fontSize: "0.88rem",
              fontWeight: "500",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <i className="fas fa-check-circle"></i>
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ position: "relative", marginBottom: "1rem" }}>
            <i
              className="fas fa-user"
              style={{
                position: "absolute",
                left: "1rem",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--text-muted)",
                fontSize: "0.95rem",
              }}
            ></i>
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              required
              style={{ paddingLeft: "2.75rem" }}
            />
          </div>

          <div style={{ position: "relative", marginBottom: "1rem" }}>
            <i
              className="fas fa-envelope"
              style={{
                position: "absolute",
                left: "1rem",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--text-muted)",
                fontSize: "0.95rem",
              }}
            ></i>
            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              required
              style={{ paddingLeft: "2.75rem" }}
            />
          </div>

          <div style={{ position: "relative", marginBottom: "1rem" }}>
            <i
              className="fas fa-lock"
              style={{
                position: "absolute",
                left: "1rem",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--text-muted)",
                fontSize: "0.95rem",
              }}
            ></i>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
              style={{ paddingLeft: "2.75rem", paddingRight: "2.75rem" }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
              style={{
                position: "absolute",
                right: "0.85rem",
                top: "50%",
                transform: "translateY(-50%)",
                background: "none",
                border: "none",
                color: "var(--text-muted)",
                cursor: "pointer",
                padding: "0.25rem",
              }}
            >
              <i
                className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"}`}
              ></i>
            </button>
          </div>

          <div
            style={{
              padding: "0.75rem 1rem",
              background: "#eff6ff",
              color: "#1e40af",
              border: "1px solid #bfdbfe",
              borderRadius: "var(--radius-lg)",
              marginBottom: "1.25rem",
              fontSize: "0.83rem",
              display: "flex",
              alignItems: "center",
              gap: "0.55rem",
            }}
          >
            <i className="fas fa-info-circle"></i>
            <span>
              Doctor, Receptionist, and Pharmacist accounts are created by the
              Admin.
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            style={{ background: "var(--success-gradient)" }}
          >
            <i
              className="fas fa-user-plus"
              style={{ marginRight: "0.5rem" }}
            ></i>
            {submitting ? "Creating Account..." : "Create Patient Account"}
          </button>
        </form>

        <p className="link">
          Already have an account? <Link to="/login">Sign In</Link>
        </p>
        <p className="link" style={{ marginTop: "0.5rem", fontSize: "0.82rem" }}>
          <Link to="/" style={{ color: "var(--text-secondary)" }}>
            <i className="fas fa-arrow-left" style={{ marginRight: "0.3rem" }}></i>
            Back to Home
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
