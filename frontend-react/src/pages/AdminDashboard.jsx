/**
 * Component: AdminDashboard
 * Description: Renders the AdminDashboard UI with system-wide statistics and management cards.
 */

import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import DashboardHeader from "../components/DashboardHeader";
import DashboardCard from "../components/DashboardCard";
import API from "../api";

const AdminDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPatients: 0,
    totalDoctors: 0,
    totalReceptionists: 0,
    totalPharmacists: 0,
    totalAdmins: 0,
    totalAppointments: 0,
    pendingAppointments: 0,
    todayAppointments: 0,
    totalBills: 0,
    totalRevenue: 0,
    totalMedicines: 0,
  });

  useEffect(() => {
    if (user?.id) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      const res = await API.post("/getDashboardStats", {
        user_id: user.id,
        role: user.role,
      });
      if (res.data.success && res.data.stats) {
        setStats(res.data.stats);
      }
    } catch (err) {
      console.error("Error fetching admin stats:", err);
    }
  };

  const statCardStyle = (gradient, shadowColor) => ({
    background: gradient,
    color: "white",
    padding: "28px",
    borderRadius: "16px",
    boxShadow: `0 10px 15px -3px ${shadowColor}`,
    transition: "all 0.3s",
    cursor: "default",
  });

  return (
    <>
      <DashboardHeader title="MediScript — Admin Dashboard" />
      <div className="container">
        <div className="welcome-bar">
          <div>
            <h2 className="welcome">Welcome, {user?.name || "Admin"}</h2>
            <p className="welcome-subtitle">
              Manage hospital users, monitor appointments, and oversee pharmacy
              operations.
            </p>
          </div>
          <div
            style={{
              background: "white",
              padding: "0.6rem 1rem",
              borderRadius: "12px",
              border: "1px solid #e2e8f0",
              fontSize: "0.85rem",
              fontWeight: "600",
              color: "#475569",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <i
              className="fas fa-calendar-alt"
              style={{ color: "#d97706", marginRight: "0.45rem" }}
            ></i>
            {new Date().toLocaleDateString("en-IN", {
              weekday: "short",
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </div>
        </div>

        {/* Statistics Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: "24px",
            marginBottom: "40px",
          }}
        >
          <div
            style={statCardStyle(
              "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
              "rgba(245, 158, 11, 0.3)",
            )}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-4px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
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
              <div style={{ fontSize: "14px", opacity: 0.9, fontWeight: "600" }}>
                Total Users
              </div>
              <i
                className="fas fa-users"
                style={{ fontSize: "28px", opacity: 0.85 }}
              ></i>
            </div>
            <div style={{ fontSize: "42px", fontWeight: "bold" }}>
              {stats.totalUsers}
            </div>
            <div style={{ fontSize: "12px", opacity: 0.85, marginTop: "8px" }}>
              {stats.totalDoctors} Doctors • {stats.totalPatients} Patients •{" "}
              {stats.totalReceptionists + stats.totalPharmacists} Staff
            </div>
          </div>

          <div
            style={statCardStyle(
              "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
              "rgba(59, 130, 246, 0.3)",
            )}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-4px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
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
              <div style={{ fontSize: "14px", opacity: 0.9, fontWeight: "600" }}>
                Total Appointments
              </div>
              <i
                className="fas fa-calendar-check"
                style={{ fontSize: "28px", opacity: 0.85 }}
              ></i>
            </div>
            <div style={{ fontSize: "42px", fontWeight: "bold" }}>
              {stats.totalAppointments}
            </div>
            <div style={{ fontSize: "12px", opacity: 0.85, marginTop: "8px" }}>
              {stats.todayAppointments} Today • {stats.pendingAppointments}{" "}
              Pending
            </div>
          </div>

          <div
            style={statCardStyle(
              "linear-gradient(135deg, #10b981 0%, #059669 100%)",
              "rgba(16, 185, 129, 0.3)",
            )}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-4px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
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
              <div style={{ fontSize: "14px", opacity: 0.9, fontWeight: "600" }}>
                Pharmacy Revenue
              </div>
              <i
                className="fas fa-indian-rupee-sign"
                style={{ fontSize: "28px", opacity: 0.85 }}
              ></i>
            </div>
            <div style={{ fontSize: "42px", fontWeight: "bold" }}>
              ₹{parseFloat(stats.totalRevenue || 0).toFixed(0)}
            </div>
            <div style={{ fontSize: "12px", opacity: 0.85, marginTop: "8px" }}>
              Across {stats.totalBills} issued bills
            </div>
          </div>

          <div
            style={statCardStyle(
              "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
              "rgba(139, 92, 246, 0.3)",
            )}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-4px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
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
              <div style={{ fontSize: "14px", opacity: 0.9, fontWeight: "600" }}>
                Medicine Catalogue
              </div>
              <i
                className="fas fa-capsules"
                style={{ fontSize: "28px", opacity: 0.85 }}
              ></i>
            </div>
            <div style={{ fontSize: "42px", fontWeight: "bold" }}>
              {stats.totalMedicines}
            </div>
            <div style={{ fontSize: "12px", opacity: 0.85, marginTop: "8px" }}>
              Active medicines in inventory
            </div>
          </div>
        </div>

        <h3 className="section-title">
          <i className="fas fa-th-large" style={{ color: "#d97706" }}></i>
          <span>Administration Modules</span>
        </h3>

        {/* Navigation Cards */}
        <div className="grid">
          <DashboardCard
            icon="fa-users-cog"
            title="User & Staff Management"
            description="Create, edit, search, and manage Doctors, Receptionists, Pharmacists, Patients, and Admins"
            link="/admin-users"
            gradient="linear-gradient(135deg, #f59e0b 0%, #d97706 100%)"
          />
          <DashboardCard
            icon="fa-chart-pie"
            title="Hospital Analytics & Overview"
            description="Monitor role distribution, appointment status metrics, and doctor workload performance"
            link="/admin-overview"
            gradient="linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)"
          />
          <DashboardCard
            icon="fa-calendar-days"
            title="Manage Appointments"
            description="View all hospital appointments, review pending requests, and override statuses"
            link="/manage-appointments"
            gradient="linear-gradient(135deg, #ec4899 0%, #db2777 100%)"
          />
          <DashboardCard
            icon="fa-file-invoice-dollar"
            title="Billing History"
            description="Inspect all pharmacy bills, patient transactions, and payment methods"
            link="/billing-history"
            gradient="linear-gradient(135deg, #10b981 0%, #059669 100%)"
          />
          <DashboardCard
            icon="fa-chart-bar"
            title="Billing Analysis Report"
            description="Revenue trends, top dispensed medicines, and printable financial reports"
            link="/billing-analysis"
            gradient="linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)"
          />
          <DashboardCard
            icon="fa-capsules"
            title="Manage Medicines"
            description="Add new medicines, update packet pricing, and maintain the pharmacy catalogue"
            link="/manage-medicines"
            gradient="linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)"
          />
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
