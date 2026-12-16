/**
 * Component: DoctorDashboard
 * Description: Renders the DoctorDashboard UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import DashboardHeader from "../components/DashboardHeader";
import DashboardCard from "../components/DashboardCard";
import API from "../api";

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    todayAppointments: 0,
    totalPatients: 0,
    completedSessions: 0,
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
      <DashboardHeader title="MediScript — Doctor Dashboard" />
      <div className="container">
        <div className="welcome-bar">
          <div>
            <h2 className="welcome">Welcome, Dr. {user?.name || "Doctor"}</h2>
            <p className="welcome-subtitle">
              Review today&apos;s consultation schedule and patient medical history.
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
              background: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
              color: "white",
              padding: "28px",
              borderRadius: "16px",
              boxShadow: "0 10px 15px -3px rgba(124, 58, 237, 0.3)",
              transition: "all 0.3s",
              cursor: "pointer",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-4px)";
              e.currentTarget.style.boxShadow =
                "0 20px 25px -5px rgba(124, 58, 237, 0.4)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow =
                "0 10px 15px -3px rgba(124, 58, 237, 0.3)";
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
                Total Patients
              </div>
              <i
                className="fas fa-users"
                style={{ fontSize: "28px", opacity: 0.8 }}
              ></i>
            </div>
            <div style={{ fontSize: "42px", fontWeight: "bold" }}>
              {stats.totalPatients}
            </div>
            <div style={{ fontSize: "12px", opacity: 0.8, marginTop: "8px" }}>
              Under your care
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
                Completed Sessions
              </div>
              <i
                className="fas fa-check-circle"
                style={{ fontSize: "28px", opacity: 0.8 }}
              ></i>
            </div>
            <div style={{ fontSize: "42px", fontWeight: "bold" }}>
              {stats.completedSessions}
            </div>
            <div style={{ fontSize: "12px", opacity: 0.8, marginTop: "8px" }}>
              Total consultations
            </div>
          </div>
        </div>

        <h3 className="section-title">
          <i className="fas fa-th-large" style={{ color: "#7c3aed" }}></i>
          <span>Clinical Workspace</span>
        </h3>
        <div className="grid">
          <DashboardCard
            icon="fa-calendar-check"
            title="Appointments"
            description="View day-wise confirmed appointments"
            link="/doctor-week-view"
            gradient="linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)"
          />
          <DashboardCard
            icon="fa-notes-medical"
            title="Patient History"
            description="View previous medical records"
            link="/doctor-patient-history"
            gradient="linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)"
          />
        </div>
      </div>
    </>
  );
};

export default DoctorDashboard;
