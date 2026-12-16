/**
 * Component: PatientDashboard
 * Description: Renders the PatientDashboard UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import DashboardHeader from "../components/DashboardHeader";
import DashboardCard from "../components/DashboardCard";
import API from "../api";

const PatientDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    upcomingAppointments: 0,
    totalVisits: 0,
    totalPrescriptions: 0,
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
      <DashboardHeader title="MediScript — Patient Dashboard" />
      <div className="container">
        <div className="welcome-bar">
          <div>
            <h2 className="welcome">Welcome, {user?.name || "Patient"}</h2>
            <p className="welcome-subtitle">
              Track your upcoming visits, prescriptions, lab reports, and bills.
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
                Upcoming Appointments
              </div>
              <i
                className="fas fa-calendar-check"
                style={{ fontSize: "28px", opacity: 0.8 }}
              ></i>
            </div>
            <div style={{ fontSize: "42px", fontWeight: "bold" }}>
              {stats.upcomingAppointments}
            </div>
            <div style={{ fontSize: "12px", opacity: 0.8, marginTop: "8px" }}>
              Scheduled visits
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
                Total Visits
              </div>
              <i
                className="fas fa-user-md"
                style={{ fontSize: "28px", opacity: 0.8 }}
              ></i>
            </div>
            <div style={{ fontSize: "42px", fontWeight: "bold" }}>
              {stats.totalVisits}
            </div>
            <div style={{ fontSize: "12px", opacity: 0.8, marginTop: "8px" }}>
              Completed consultations
            </div>
          </div>

          <div
            style={{
              background: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
              color: "white",
              padding: "28px",
              borderRadius: "16px",
              boxShadow: "0 10px 15px -3px rgba(139, 92, 246, 0.3)",
              transition: "all 0.3s",
              cursor: "pointer",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-4px)";
              e.currentTarget.style.boxShadow =
                "0 20px 25px -5px rgba(139, 92, 246, 0.4)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow =
                "0 10px 15px -3px rgba(139, 92, 246, 0.3)";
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
                Prescriptions
              </div>
              <i
                className="fas fa-file-prescription"
                style={{ fontSize: "28px", opacity: 0.8 }}
              ></i>
            </div>
            <div style={{ fontSize: "42px", fontWeight: "bold" }}>
              {stats.totalPrescriptions}
            </div>
            <div style={{ fontSize: "12px", opacity: 0.8, marginTop: "8px" }}>
              Medical prescriptions
            </div>
          </div>
        </div>

        <h3 className="section-title">
          <i className="fas fa-th-large" style={{ color: "#2563eb" }}></i>
          <span>Patient Services</span>
        </h3>
        <div className="grid">
          <DashboardCard
            icon="fa-calendar-plus"
            title="Book Appointment"
            description="Schedule appointment with doctor"
            link="/book-appointment"
            gradient="linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)"
          />
          <DashboardCard
            icon="fa-calendar-check"
            title="My Appointments"
            description="View appointment status"
            link="/my-appointments"
            gradient="linear-gradient(135deg, #10b981 0%, #059669 100%)"
          />
          <DashboardCard
            icon="fa-clock-rotate-left"
            title="Reschedule Requests"
            description="Doctor unavailable? Choose new slot"
            link="/reschedule-requests"
            gradient="linear-gradient(135deg, #f59e0b 0%, #d97706 100%)"
          />
          <DashboardCard
            icon="fa-file-prescription"
            title="Prescriptions"
            description="View your prescription history"
            link="/my-prescriptions"
            gradient="linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)"
          />
          <DashboardCard
            icon="fa-file-medical"
            title="Medical Reports"
            description="View uploaded lab reports"
            link="/my-reports"
            gradient="linear-gradient(135deg, #ec4899 0%, #db2777 100%)"
          />
          <DashboardCard
            icon="fa-receipt"
            title="My Bills"
            description="View pharmacy records & invoices"
            link="/my-bills"
            gradient="linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)"
          />
        </div>
      </div>
    </>
  );
};

export default PatientDashboard;
