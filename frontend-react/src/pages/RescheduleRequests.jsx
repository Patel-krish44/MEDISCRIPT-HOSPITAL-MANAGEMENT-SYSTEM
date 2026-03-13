/**
 * Component: RescheduleRequests
 * Description: Renders the RescheduleRequests UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api";

const RescheduleRequests = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const patientId = user?.id || localStorage.getItem("user_id");

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const res = await API.post("/getMyAppointments", {
        patient_id: patientId,
      });
      if (res.data.success) {
        // Filter only those pending patient action
        const pending = res.data.appointments.filter(
          (a) => a.status === "Reschedule_Pending_Patient",
        );
        setRequests(pending);
      }
    } catch (err) {
      console.error("Failed to fetch requests", err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return "";
    // Parse date manually to avoid timezone issues
    const [year, month, day] = isoString.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <>
      <div className="header">
        <div>
          <i className="fas fa-clock-rotate-left"></i> Reschedule Requests
        </div>
        <div className="header-actions">
          <Link to="/patient-dashboard">
            <i className="fas fa-arrow-left"></i> Back
          </Link>
        </div>
      </div>
      <div className="container">
        {loading ? (
          <div
            style={{
              textAlign: "center",
              padding: "3rem",
              color: "var(--text-secondary)",
            }}
          >
            <i
              className="fas fa-spinner fa-spin"
              style={{
                fontSize: "2rem",
                marginBottom: "1rem",
                color: "var(--primary-solid)",
              }}
            ></i>
            <p>Loading requests...</p>
          </div>
        ) : requests.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "3rem",
              background: "var(--surface-elevated)",
              borderRadius: "var(--radius-xl)",
              boxShadow: "var(--shadow-md)",
            }}
          >
            <i
              className="fas fa-calendar-check"
              style={{
                fontSize: "3rem",
                color: "var(--text-muted)",
                marginBottom: "1rem",
              }}
            ></i>
            <p
              style={{
                color: "var(--text-secondary)",
                fontSize: "1.1rem",
                marginBottom: "1rem",
              }}
            >
              No active reschedule requests
            </p>
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
              You're all set! Check back later for any new requests.
            </p>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: "1.5rem" }}>
              <h3 style={{ color: "var(--text-primary)", margin: 0 }}>
                <i
                  className="fas fa-bell"
                  style={{
                    marginRight: "0.5rem",
                    color: "var(--warning-solid)",
                  }}
                ></i>
                Pending Requests ({requests.length})
              </h3>
              <p
                style={{
                  color: "var(--text-secondary)",
                  fontSize: "0.9rem",
                  marginTop: "0.5rem",
                }}
              >
                Review and respond to reschedule proposals from your
                receptionist
              </p>
            </div>
            <table className="appt-table">
              <thead>
                <tr>
                  <th>
                    <i
                      className="fas fa-user-doctor"
                      style={{ marginRight: "0.5rem" }}
                    ></i>
                    Doctor
                  </th>
                  <th>
                    <i
                      className="fas fa-calendar"
                      style={{ marginRight: "0.5rem" }}
                    ></i>
                    Proposed Date
                  </th>
                  <th>
                    <i
                      className="fas fa-clock"
                      style={{ marginRight: "0.5rem" }}
                    ></i>
                    Proposed Time
                  </th>
                  <th>
                    <i
                      className="fas fa-info-circle"
                      style={{ marginRight: "0.5rem" }}
                    ></i>
                    Status
                  </th>
                  <th>
                    <i
                      className="fas fa-tasks"
                      style={{ marginRight: "0.5rem" }}
                    ></i>
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {requests.map((a, index) => (
                  <tr key={index}>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                        }}
                      >
                        <i
                          className="fas fa-user-md"
                          style={{ color: "var(--primary-solid)" }}
                        ></i>
                        <strong>{a.doctor_name}</strong>
                      </div>
                    </td>
                    <td>
                      {/* Show Proposed Date if available, else current */}
                      {a.proposed_date
                        ? formatDate(a.proposed_date)
                        : formatDate(a.appointment_date)}
                    </td>
                    <td>{a.proposed_time || a.appointment_time}</td>
                    <td>
                      <span className="status-badge action-required">
                        <i
                          className="fas fa-exclamation-triangle"
                          style={{ marginRight: "0.5rem" }}
                        ></i>
                        Action Required
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => {
                          localStorage.setItem(
                            "reschedule_appointment_id",
                            a.appointment_id,
                          );
                          localStorage.setItem(
                            "reschedule_doctor_id",
                            a.doctor_id,
                          );
                          window.location.href = "/reschedule";
                        }}
                        className="btn btn-primary"
                        style={{
                          padding: "0.5rem 1rem",
                          fontSize: "0.875rem",
                        }}
                      >
                        <i
                          className="fas fa-eye"
                          style={{ marginRight: "0.5rem" }}
                        ></i>
                        Review Request
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </>
  );
};

export default RescheduleRequests;
