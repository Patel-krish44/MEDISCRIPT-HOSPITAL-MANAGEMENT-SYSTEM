/**
 * Component: DashboardCard
 * Description: Renders an interactive module card on role dashboards.
 */

import React from "react";
import { useNavigate } from "react-router-dom";

const DashboardCard = ({ icon, title, description, link, gradient }) => {
  const navigate = useNavigate();

  const accentGradient =
    gradient || "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)";

  const handleClick = () => {
    if (link) navigate(link);
  };

  return (
    <div
      className="card"
      onClick={handleClick}
      style={{
        cursor: link ? "pointer" : "default",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "4px",
          background: accentGradient,
        }}
      ></div>

      <div>
        <div
          className="card-icon-wrapper"
          style={{
            background: accentGradient,
          }}
        >
          <i className={`fas ${icon}`}></i>
        </div>

        <h3>{title}</h3>
        <p>{description}</p>
      </div>

      {link && (
        <div
          style={{
            marginTop: "0.75rem",
            paddingTop: "0.85rem",
            borderTop: "1px solid #f1f5f9",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            color: "#4f46e5",
            fontWeight: "600",
            fontSize: "0.875rem",
          }}
        >
          <span>Open Module</span>
          <i
            className="fas fa-arrow-right card-arrow"
            style={{ fontSize: "0.85rem", color: "#4f46e5", margin: 0 }}
          ></i>
        </div>
      )}
    </div>
  );
};

export default DashboardCard;
