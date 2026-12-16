/**
 * Component: MyAppointments
 * Description: Renders the MyAppointments UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api";
import StatusBadge from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";
import LoadingSkeleton from "../components/LoadingSkeleton";
import SearchBar from "../components/SearchBar";
import { formatDate } from "../utils/dateFormatter";

const MyAppointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const patientId = user?.id || localStorage.getItem("user_id");

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const res = await API.post("/getMyAppointments", {
        patient_id: patientId,
      });
      if (res.data.success) {
        setAppointments(res.data.appointments);
      }
    } catch (err) {
      console.error("Failed to fetch appointments", err);
    } finally {
      setLoading(false);
    }
  };

  // Filter appointments based on search term
  const filteredAppointments = appointments.filter((a) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      a.doctor_name?.toLowerCase().includes(search) ||
      formatDate(a.appointment_date).toLowerCase().includes(search) ||
      a.status?.toLowerCase().includes(search) ||
      a.appointment_time?.includes(search)
    );
  });

  return (
    <>
      <div className="header">
        <div>
          <i className="fas fa-calendar-check"></i> My Appointments
        </div>
        <div className="header-actions">
          <Link to="/patient-dashboard">
            <i className="fas fa-arrow-left"></i> Back
          </Link>
        </div>
      </div>
      <div className="container">
        {!loading && appointments.length > 0 && (
          <div style={{ marginBottom: "1.5rem" }}>
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search by doctor, date, status, or time..."
            />
          </div>
        )}

        {loading ? (
          <LoadingSkeleton type="table" />
        ) : appointments.length === 0 ? (
          <EmptyState
            icon="calendar-xmark"
            title="No appointments found"
            description="You haven't booked any appointments yet"
            actionLabel="Book Your First Appointment"
            actionLink="/book-appointment"
          />
        ) : filteredAppointments.length === 0 ? (
          <EmptyState
            icon="search"
            title="No matching appointments"
            description={`No appointments found matching "${searchTerm}"`}
          />
        ) : (
          <>
            <div
              style={{
                marginBottom: "1.5rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <h3 style={{ color: "var(--text-primary)", margin: 0 }}>
                <i
                  className="fas fa-list"
                  style={{
                    marginRight: "0.5rem",
                    color: "var(--primary-solid)",
                  }}
                ></i>
                Your Appointments ({filteredAppointments.length})
              </h3>
              <Link
                to="/book-appointment"
                className="btn btn-primary"
                style={{ padding: "0.5rem 1.25rem" }}
              >
                <i
                  className="fas fa-plus"
                  style={{ marginRight: "0.5rem" }}
                ></i>
                Book New
              </Link>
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
                    Date
                  </th>
                  <th>
                    <i
                      className="fas fa-clock"
                      style={{ marginRight: "0.5rem" }}
                    ></i>
                    Time
                  </th>
                  <th>
                    <i
                      className="fas fa-info-circle"
                      style={{ marginRight: "0.5rem" }}
                    ></i>
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.map((a, index) => (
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
                    <td>{formatDate(a.appointment_date)}</td>
                    <td>{a.appointment_time}</td>
                    <td>
                      <StatusBadge status={a.status} />
                      {a.status === "Rejected" && a.rejection_reason && (
                        <div
                          style={{
                            fontSize: "0.8rem",
                            color: "#dc2626",
                            marginTop: "0.5rem",
                            fontStyle: "italic",
                            padding: "0.5rem",
                            background:
                              "linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)",
                            borderRadius: "var(--radius-md)",
                          }}
                        >
                          <i
                            className="fas fa-exclamation-circle"
                            style={{ marginRight: "0.5rem" }}
                          ></i>
                          {a.rejection_reason}
                        </div>
                      )}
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

export default MyAppointments;
