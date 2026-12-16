/**
 * Component: AdminOverview
 * Description: System-wide hospital analytics, role breakdown, appointment metrics, and doctor load.
 */

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api";
import toast from "react-hot-toast";
import LoadingSkeleton from "../components/LoadingSkeleton";

const AdminOverview = () => {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOverview();
  }, []);

  const fetchOverview = async () => {
    setLoading(true);
    try {
      const res = await API.get("/admin/overview");
      if (res.data.success) {
        setOverview(res.data.overview);
      } else {
        toast.error(res.data.message || "Failed to load overview");
      }
    } catch (err) {
      console.error("Admin overview error:", err);
    } finally {
      setLoading(false);
    }
  };

  const cardStyle = {
    background: "white",
    padding: "24px",
    borderRadius: "16px",
    boxShadow: "0 4px 6px -1px rgba(0,0,0,0.08)",
    border: "1px solid #f3f4f6",
  };

  const totals = overview?.totals || {};
  const usersByRole = overview?.usersByRole || [];
  const apptsByStatus = overview?.appointmentsByStatus || [];
  const doctorPerformance = overview?.doctorPerformance || [];
  const recentUsers = overview?.recentUsers || [];

  const maxUsersInRole = Math.max(...usersByRole.map((r) => r.count), 1);
  const maxApptsInStatus = Math.max(...apptsByStatus.map((a) => a.count), 1);

  return (
    <>
      <div
        className="header"
        style={{ background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <i className="fas fa-chart-pie"></i>
          <span>Hospital Analytics & Overview</span>
        </div>
        <div className="header-actions" style={{ display: "flex", gap: "12px" }}>
          <button
            onClick={fetchOverview}
            style={{
              background: "rgba(255,255,255,0.2)",
              color: "white",
              border: "1px solid rgba(255,255,255,0.3)",
              padding: "8px 14px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "13px",
            }}
          >
            <i className="fas fa-sync-alt"></i> Refresh
          </button>
          <Link to="/admin-dashboard">
            <i className="fas fa-arrow-left"></i> Back
          </Link>
        </div>
      </div>

      <div className="container" style={{ maxWidth: "1200px" }}>
        {loading ? (
          <LoadingSkeleton type="table" />
        ) : (
          <>
            {/* Summary Tiles */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "18px",
                marginBottom: "28px",
              }}
            >
              {[
                {
                  label: "Total Prescriptions",
                  value: totals.totalPrescriptions || 0,
                  icon: "fa-file-prescription",
                  color: "#6366f1",
                },
                {
                  label: "Medical Reports",
                  value: totals.totalReports || 0,
                  icon: "fa-file-medical",
                  color: "#3b82f6",
                },
                {
                  label: "Pharmacy Bills",
                  value: totals.totalBills || 0,
                  icon: "fa-receipt",
                  color: "#10b981",
                },
                {
                  label: "Total Revenue",
                  value: `₹${parseFloat(totals.totalRevenue || 0).toFixed(2)}`,
                  icon: "fa-indian-rupee-sign",
                  color: "#f59e0b",
                },
                {
                  label: "Medicines Listed",
                  value: totals.totalMedicines || 0,
                  icon: "fa-capsules",
                  color: "#8b5cf6",
                },
              ].map((item) => (
                <div key={item.label} style={cardStyle}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "8px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "13px",
                        fontWeight: "600",
                        color: "#6b7280",
                      }}
                    >
                      {item.label}
                    </span>
                    <i
                      className={`fas ${item.icon}`}
                      style={{ color: item.color, fontSize: "18px" }}
                    ></i>
                  </div>
                  <div
                    style={{
                      fontSize: "28px",
                      fontWeight: "700",
                      color: "#111827",
                    }}
                  >
                    {item.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Role Distribution & Appointment Breakdown */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
                gap: "24px",
                marginBottom: "28px",
              }}
            >
              <div style={cardStyle}>
                <h3 style={{ margin: "0 0 18px", color: "#111827" }}>
                  <i
                    className="fas fa-user-shield"
                    style={{ color: "#f59e0b", marginRight: "8px" }}
                  ></i>
                  Users by Role
                </h3>
                {usersByRole.length === 0 ? (
                  <p style={{ color: "#6b7280" }}>No user data available.</p>
                ) : (
                  <div style={{ display: "grid", gap: "12px" }}>
                    {usersByRole.map((row) => (
                      <div key={row.role}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: "14px",
                            fontWeight: "600",
                            marginBottom: "4px",
                          }}
                        >
                          <span>{row.role}</span>
                          <span>{row.count}</span>
                        </div>
                        <div
                          style={{
                            height: "8px",
                            background: "#f3f4f6",
                            borderRadius: "9999px",
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              width: `${(row.count / maxUsersInRole) * 100}%`,
                              height: "100%",
                              background:
                                "linear-gradient(90deg, #f59e0b 0%, #d97706 100%)",
                              borderRadius: "9999px",
                            }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={cardStyle}>
                <h3 style={{ margin: "0 0 18px", color: "#111827" }}>
                  <i
                    className="fas fa-calendar-alt"
                    style={{ color: "#3b82f6", marginRight: "8px" }}
                  ></i>
                  Appointments by Status
                </h3>
                {apptsByStatus.length === 0 ? (
                  <p style={{ color: "#6b7280" }}>No appointments recorded yet.</p>
                ) : (
                  <div style={{ display: "grid", gap: "12px" }}>
                    {apptsByStatus.map((row) => (
                      <div key={row.status}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: "14px",
                            fontWeight: "600",
                            marginBottom: "4px",
                          }}
                        >
                          <span>{row.status}</span>
                          <span>{row.count}</span>
                        </div>
                        <div
                          style={{
                            height: "8px",
                            background: "#f3f4f6",
                            borderRadius: "9999px",
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              width: `${(row.count / maxApptsInStatus) * 100}%`,
                              height: "100%",
                              background:
                                "linear-gradient(90deg, #3b82f6 0%, #6366f1 100%)",
                              borderRadius: "9999px",
                            }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Doctor Performance & Recent Registrations */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
                gap: "24px",
              }}
            >
              <div style={cardStyle}>
                <h3 style={{ margin: "0 0 16px", color: "#111827" }}>
                  <i
                    className="fas fa-user-md"
                    style={{ color: "#7c3aed", marginRight: "8px" }}
                  ></i>
                  Doctor Workload
                </h3>
                {doctorPerformance.length === 0 ? (
                  <p style={{ color: "#6b7280" }}>No doctors registered yet.</p>
                ) : (
                  <table className="appt-table" style={{ width: "100%" }}>
                    <thead>
                      <tr>
                        <th>Doctor</th>
                        <th>Specialization</th>
                        <th>Total</th>
                        <th>Completed</th>
                      </tr>
                    </thead>
                    <tbody>
                      {doctorPerformance.map((doc) => (
                        <tr key={doc.id}>
                          <td style={{ fontWeight: "600" }}>{doc.name}</td>
                          <td>{doc.specialization}</td>
                          <td>{doc.total_appointments}</td>
                          <td>{doc.completed_appointments || 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div style={cardStyle}>
                <h3 style={{ margin: "0 0 16px", color: "#111827" }}>
                  <i
                    className="fas fa-user-clock"
                    style={{ color: "#10b981", marginRight: "8px" }}
                  ></i>
                  Recently Added Accounts
                </h3>
                {recentUsers.length === 0 ? (
                  <p style={{ color: "#6b7280" }}>No users yet.</p>
                ) : (
                  <table className="appt-table" style={{ width: "100%" }}>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Role</th>
                        <th>User ID</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentUsers.map((u) => (
                        <tr key={u.id}>
                          <td>
                            <div style={{ fontWeight: "600" }}>{u.name}</div>
                            <div style={{ fontSize: "12px", color: "#6b7280" }}>
                              {u.email}
                            </div>
                          </td>
                          <td>{u.role}</td>
                          <td style={{ fontSize: "13px", color: "#6b7280" }}>
                            #{u.id}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default AdminOverview;
