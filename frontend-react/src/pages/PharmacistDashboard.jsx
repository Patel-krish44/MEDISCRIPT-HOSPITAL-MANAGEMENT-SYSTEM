/**
 * Component: PharmacistDashboard
 * Description: Renders the PharmacistDashboard UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import DashboardHeader from "../components/DashboardHeader";
import DashboardCard from "../components/DashboardCard";
import API from "../api";

const PharmacistDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    pendingPrescriptions: 0,
    billsIssuedToday: 0,
    todayRevenue: 0,
  });

  useEffect(() => {
    fetchStats();
  }, [user]);

  const fetchStats = async () => {
    try {
      const res = await API.post("/getDashboardStats", {
        user_id: user.id,
        role: user.role,
      });
      if (res.data.success) {
        setStats(res.data.stats);
      }
    } catch (err) {
      console.error("Error fetching stats:", err);
    }
  };

  return (
    <>
      <DashboardHeader title="MediScript — Pharmacist Dashboard" />
      <div className="container">
        <div className="welcome-bar">
          <div>
            <h2 className="welcome">Welcome, {user?.name || "Pharmacist"}</h2>
            <p className="welcome-subtitle">
              Dispense prescriptions, manage medicines, and analyze billing.
            </p>
          </div>
        </div>

        {/* Statistics Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "24px",
            marginBottom: "40px",
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
              color: "white",
              padding: "28px",
              borderRadius: "16px",
              boxShadow: "0 10px 15px -3px rgba(245, 158, 11, 0.3)",
              transition: "all 0.3s",
              cursor: "pointer",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-4px)";
              e.currentTarget.style.boxShadow =
                "0 20px 25px -5px rgba(245, 158, 11, 0.4)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow =
                "0 10px 15px -3px rgba(245, 158, 11, 0.3)";
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "12px",
              }}
            >
              <div
                style={{ fontSize: "14px", opacity: 0.9, fontWeight: "600" }}
              >
                Pending Prescriptions
              </div>
              <i
                className="fas fa-file-prescription"
                style={{ fontSize: "28px", opacity: 0.8 }}
              ></i>
            </div>
            <div style={{ fontSize: "42px", fontWeight: "bold" }}>
              {stats.pendingPrescriptions}
            </div>
            <div style={{ fontSize: "12px", opacity: 0.8, marginTop: "8px" }}>
              Awaiting processing
            </div>
          </div>

          <div
            style={{
              background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
              color: "white",
              padding: "28px",
              borderRadius: "16px",
              boxShadow: "0 10px 15px -3px rgba(59, 130, 246, 0.3)",
              transition: "all 0.3s",
              cursor: "pointer",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-4px)";
              e.currentTarget.style.boxShadow =
                "0 20px 25px -5px rgba(59, 130, 246, 0.4)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow =
                "0 10px 15px -3px rgba(59, 130, 246, 0.3)";
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "12px",
              }}
            >
              <div
                style={{ fontSize: "14px", opacity: 0.9, fontWeight: "600" }}
              >
                Bills Issued Today
              </div>
              <i
                className="fas fa-receipt"
                style={{ fontSize: "28px", opacity: 0.8 }}
              ></i>
            </div>
            <div style={{ fontSize: "42px", fontWeight: "bold" }}>
              {stats.billsIssuedToday}
            </div>
            <div style={{ fontSize: "12px", opacity: 0.8, marginTop: "8px" }}>
              Completed transactions
            </div>
          </div>

          <div
            style={{
              background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
              color: "white",
              padding: "28px",
              borderRadius: "16px",
              boxShadow: "0 10px 15px -3px rgba(16, 185, 129, 0.3)",
              transition: "all 0.3s",
              cursor: "pointer",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-4px)";
              e.currentTarget.style.boxShadow =
                "0 20px 25px -5px rgba(16, 185, 129, 0.4)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow =
                "0 10px 15px -3px rgba(16, 185, 129, 0.3)";
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "12px",
              }}
            >
              <div
                style={{ fontSize: "14px", opacity: 0.9, fontWeight: "600" }}
              >
                Today's Revenue
              </div>
              <i
                className="fas fa-rupee-sign"
                style={{ fontSize: "28px", opacity: 0.8 }}
              ></i>
            </div>
            <div style={{ fontSize: "42px", fontWeight: "bold" }}>
              ₹{stats.todayRevenue}
            </div>
            <div style={{ fontSize: "12px", opacity: 0.8, marginTop: "8px" }}>
              Total earnings
            </div>
          </div>
        </div>

        <h3 className="section-title">
          <i className="fas fa-th-large" style={{ color: "#059669" }}></i>
          <span>Pharmacy Operations</span>
        </h3>
        <div className="grid">
          <DashboardCard
            icon="fa-file-prescription"
            title="Verify Prescriptions"
            description="Review and process doctor prescriptions"
            link="/pharmacist-prescriptions"
            gradient="linear-gradient(135deg, #f59e0b 0%, #d97706 100%)"
          />
          <DashboardCard
            icon="fa-receipt"
            title="Billing History"
            description="View all issued medicine bills"
            link="/billing-history"
            gradient="linear-gradient(135deg, #10b981 0%, #059669 100%)"
          />
          <DashboardCard
            icon="fa-capsules"
            title="Manage Medicines"
            description="Add and manage medicine catalogue & prices"
            link="/manage-medicines"
            gradient="linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)"
          />
          <DashboardCard
            icon="fa-chart-bar"
            title="Billing Analysis Report"
            description="Revenue trends, top medicines & payment breakdown"
            link="/billing-analysis"
            gradient="linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)"
          />
        </div>
      </div>
    </>
  );
};

export default PharmacistDashboard;
