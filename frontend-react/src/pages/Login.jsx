/**
 * Component: Login
 * Description: Renders the Login UI with role selector pills and password visibility toggle.
 */

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api";

const ROLE_OPTIONS = [
  { value: "Patient", label: "Patient", icon: "fa-user" },
  { value: "Doctor", label: "Doctor", icon: "fa-user-md" },
  { value: "Receptionist", label: "Reception", icon: "fa-headset" },
  { value: "Pharmacist", label: "Pharmacy", icon: "fa-pills" },
  { value: "Admin", label: "Admin", icon: "fa-shield-halved" },
];

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Patient");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!role) {
      setError("Please select a role");
      return;
    }

    setSubmitting(true);
    try {
      const res = await API.post("/login", { email, password, role });
      if (res.data.success) {
        login({
          id: res.data.user_id,
          name: res.data.name,
          role: res.data.role,
        });
        const userRole = res.data.role.toLowerCase();
        navigate(`/${userRole}-dashboard`);
      } else {
        setError(res.data.message || "Invalid email or role");
      }
    } catch (err) {
      setError("Server connection failed. Make sure backend is running.");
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
              background: "var(--primary-gradient)",
              color: "white",
              fontSize: "1.5rem",
              marginBottom: "0.75rem",
              boxShadow: "var(--shadow-glow)",
            }}
            title="Back to Home"
          >
            <i className="fas fa-hospital"></i>
          </Link>
          <h2>Welcome Back</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.92rem" }}>
            Choose your portal role and sign in to MediScript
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
              marginBottom: "1.1rem",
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

        <form onSubmit={handleSubmit}>
          <div
            style={{
              fontSize: "0.8rem",
              fontWeight: "600",
              color: "var(--text-secondary)",
              marginBottom: "0.5rem",
              textTransform: "uppercase",
              letterSpacing: "0.04em",
            }}
          >
            Select Role
          </div>
          <div className="role-pill-grid">
            {ROLE_OPTIONS.map((opt) => (
              <button
                type="button"
                key={opt.value}
                onClick={() => setRole(opt.value)}
                className={`role-pill-btn ${role === opt.value ? "active" : ""}`}
              >
                <i className={`fas ${opt.icon}`}></i>
                <span>{opt.label}</span>
              </button>
            ))}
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
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ paddingLeft: "2.75rem" }}
            />
          </div>

          <div style={{ position: "relative", marginBottom: "1.25rem" }}>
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
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

          <button type="submit" disabled={submitting}>
            <i
              className="fas fa-sign-in-alt"
              style={{ marginRight: "0.5rem" }}
            ></i>
            {submitting ? "Signing In..." : `Sign In as ${role}`}
          </button>
        </form>

        <p className="link">
          New patient? <Link to="/register">Create Patient Account</Link>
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

export default Login;
