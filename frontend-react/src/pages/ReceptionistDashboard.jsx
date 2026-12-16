/**
 * Component: ReceptionistDashboard
 * Description: Renders the ReceptionistDashboard UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import DashboardHeader from "../components/DashboardHeader";
import DashboardCard from "../components/DashboardCard";
import API from "../api";

const ReceptionistDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    pendingAppointments: 0,
    todayAppointments: 0,
    confirmedAppointments: 0,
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
      <DashboardHeader title="MediScript — Receptionist Dashboard" />
      <div className="container">
        <div className="welcome-bar">
          <div>
            <h2 className="welcome">
              Welcome, {user?.name || "Receptionist"}
            </h2>
            <p className="welcome-subtitle">
              Coordinate patient check-ins, registrations, and appointment slots.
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
                Pending Approvals
              </div>
              <i
                className="fas fa-clock"
                style={{ fontSize: "28px", opacity: 0.8 }}
              ></i>
            </div>
            <div style={{ fontSize: "42px", fontWeight: "bold" }}>
              {stats.pendingAppointments}
            </div>
            <div style={{ fontSize: "12px", opacity: 0.8, marginTop: "8px" }}>
              Awaiting confirmation
            </div>
          </div>

          <div
            style={{
              background: "linear-gradient(135deg, #ec4899 0%, #db2777 100%)",
              color: "white",
              padding: "28px",
              borderRadius: "16px",
              boxShadow: "0 10px 15px -3px rgba(236, 72, 153, 0.3)",
              transition: "all 0.3s",
              cursor: "pointer",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-4px)";
              e.currentTarget.style.boxShadow =
                "0 20px 25px -5px rgba(236, 72, 153, 0.4)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow =
                "0 10px 15px -3px rgba(236, 72, 153, 0.3)";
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
                Today's Appointments
              </div>
              <i
                className="fas fa-calendar-day"
                style={{ fontSize: "28px", opacity: 0.8 }}
              ></i>
            </div>
            <div style={{ fontSize: "42px", fontWeight: "bold" }}>
              {stats.todayAppointments}
            </div>
            <div style={{ fontSize: "12px", opacity: 0.8, marginTop: "8px" }}>
              Scheduled for today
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
                Confirmed Total
              </div>
              <i
                className="fas fa-check-circle"
                style={{ fontSize: "28px", opacity: 0.8 }}
              ></i>
            </div>
            <div style={{ fontSize: "42px", fontWeight: "bold" }}>
              {stats.confirmedAppointments}
            </div>
            <div style={{ fontSize: "12px", opacity: 0.8, marginTop: "8px" }}>
              All confirmed appointments
            </div>
          </div>
        </div>

        <h3 className="section-title">
          <i className="fas fa-th-large" style={{ color: "#db2777" }}></i>
          <span>Front Desk Operations</span>
        </h3>
        <div className="grid">
          <DashboardCard
            icon="fa-user-plus"
            title="Register Patient"
            description="Add new patient into system"
            link="/register-patient"
            gradient="linear-gradient(135deg, #ec4899 0%, #db2777 100%)"
          />
          <DashboardCard
            icon="fa-calendar-days"
            title="Manage Appointments"
            description="Confirm, reschedule or update appointments"
            link="/manage-appointments"
            gradient="linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)"
          />
          <DashboardCard
            icon="fa-users"
            title="Patient Queue"
            description="Track today's visit status"
            link="/patient-queue"
            gradient="linear-gradient(135deg, #f59e0b 0%, #d97706 100%)"
          />
          <DashboardCard
            icon="fa-search"
            title="Search Patients"
            description="Find patient records quickly"
            link="/search-patients"
            gradient="linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)"
          />
        </div>
      </div>
    </>
  );
};

export default ReceptionistDashboard;
