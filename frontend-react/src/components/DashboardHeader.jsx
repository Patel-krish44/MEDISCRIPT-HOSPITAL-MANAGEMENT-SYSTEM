/**
 * Component: DashboardHeader
 * Description: Renders the role-themed sticky dashboard header with user badge, Profile, and Logout actions.
 */

import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const DashboardHeader = ({ title, bgColor }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
    navigate("/login");
  };

  const getRoleGradient = () => {
    if (bgColor) return bgColor;

    switch ((user?.role || "").toLowerCase()) {
      case "patient":
        return "linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)";
      case "doctor":
        return "linear-gradient(135deg, #6d28d9 0%, #7c3aed 100%)";
      case "receptionist":
        return "linear-gradient(135deg, #db2777 0%, #e11d48 100%)";
      case "pharmacist":
        return "linear-gradient(135deg, #059669 0%, #0d9488 100%)";
      case "admin":
        return "linear-gradient(135deg, #d97706 0%, #f59e0b 100%)";
      default:
        return "linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)";
    }
  };

  return (
    <div className="header" style={{ background: getRoleGradient() }}>
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <span
          style={{
            width: "38px",
            height: "38px",
            borderRadius: "10px",
            background: "rgba(255,255,255,0.2)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            border: "1px solid rgba(255,255,255,0.25)",
          }}
        >
          <i
            className="fas fa-hospital-user"
            style={{ fontSize: "18px", marginRight: 0 }}
          ></i>
        </span>
        <div>
          <div style={{ fontSize: "1.08rem", fontWeight: "700", lineHeight: 1.2 }}>
            {title}
          </div>
          {user?.role && (
            <div style={{ fontSize: "0.75rem", opacity: 0.85, fontWeight: "500" }}>
              {user.role} Portal
            </div>
          )}
        </div>
      </div>

      <div className="header-actions">
        <Link to="/profile">
          <i className="fas fa-user-circle" style={{ marginRight: 0 }}></i>
          <span>Profile</span>
        </Link>
        <a href="#logout" onClick={handleLogout}>
          <i className="fas fa-sign-out-alt" style={{ marginRight: 0 }}></i>
          <span>Logout</span>
        </a>
      </div>
    </div>
  );
};

export default DashboardHeader;
