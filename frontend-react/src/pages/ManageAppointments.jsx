/**
 * Component: ManageAppointments
 * Description: Renders the ManageAppointments UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api";
import toast from "react-hot-toast";
import StatusBadge from "../components/StatusBadge";
import LoadingSkeleton from "../components/LoadingSkeleton";
import SearchBar from "../components/SearchBar";
import { formatDate } from "../utils/dateFormatter";

const ManageAppointments = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const res = await API.get("/getAllAppointments");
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
      a.patient_name?.toLowerCase().includes(search) ||
      a.doctor_name?.toLowerCase().includes(search) ||
      formatDate(a.appointment_date).toLowerCase().includes(search) ||
      a.status?.toLowerCase().includes(search) ||
      a.appointment_time?.includes(search)
    );
  });

  // Sort appointments: Pending/Action-required first (newest first), then others, Completed/Rejected last
  const sortedAppointments = [...filteredAppointments].sort((a, b) => {
    // Define priority levels (lower number = higher priority)
    const getPriority = (status) => {
      if (status === "Pending") return 1;
      if (status === "Reschedule_Pending_Receptionist") return 2;
      if (status === "Confirmed") return 3;
      if (status === "Reschedule_Pending_Patient") return 4;
      if (status === "Completed") return 5;
      if (status === "Rejected") return 6;
      return 7;
    };

    const priorityA = getPriority(a.status);
    const priorityB = getPriority(b.status);

    // First, sort by priority
    if (priorityA !== priorityB) {
      return priorityA - priorityB;
    }

    // Within same priority, sort by date (newest first)
    const dateA = new Date(a.appointment_date + " " + a.appointment_time);
    const dateB = new Date(b.appointment_date + " " + b.appointment_time);
    return dateB - dateA; // Descending order (newest first)
  });

  const confirmAppt = async (id) => {
    if (!window.confirm("Confirm this appointment?")) return;
    const loadingToast = toast.loading("Confirming appointment...");
    try {
      const res = await API.post("/confirmAppointment", { appointment_id: id });
      toast.dismiss(loadingToast);
      if (res.data.success) {
        toast.success("Appointment confirmed successfully");
        fetchAppointments();
      }
    } catch (err) {
      toast.dismiss(loadingToast);
      toast.error("Failed to confirm appointment");
    }
  };

  const rejectAppt = async (id) => {
    const reason = window.prompt(
      "Please enter a reason for rejection:",
      "Doctor is unavailable",
    );
    if (reason === null) return; // Cancelled

    const loadingToast = toast.loading("Rejecting appointment...");
    try {
      const res = await API.post("/rejectAppointment", {
        appointment_id: id,
        reason: reason || "Rejected by Receptionist",
      });
      toast.dismiss(loadingToast);
      if (res.data.success) {
        toast.success("Appointment rejected");
        fetchAppointments();
      }
    } catch (err) {
      toast.dismiss(loadingToast);
      toast.error("Failed to reject appointment");
    }
  };

  const rescheduleAppt = (appointmentId, doctorId) => {
    if (!doctorId) {
      toast.error("Doctor ID missing. Cannot reschedule.");
      return;
    }
    localStorage.setItem("reschedule_appointment_id", appointmentId);
    localStorage.setItem("reschedule_doctor_id", doctorId);
    navigate("/reschedule-appointment");
  };

  const getStatusClass = (status) => {
    if (status === "Confirmed") return "confirmed";
    if (status === "Rejected") return "rejected";
    if (status === "Reschedule_Pending_Receptionist") return "action-required"; // Need to add CSS for this
    if (status === "Reschedule_Pending_Patient") return "pending";
    return "pending";
  };

  return (
    <>
      <div className="header">
        <div>
          <i className="fas fa-calendar-days"></i> Manage Appointments
        </div>
        <div className="header-actions">
          <Link
            to={
              localStorage.getItem("role") === "Admin"
                ? "/admin-dashboard"
                : "/receptionist-dashboard"
            }
          >
            <i className="fas fa-arrow-left"></i> Back
          </Link>
        </div>
      </div>
      <div className="container">
        {!loading && appointments.length > 0 && (
          <div
            style={{
              background: "white",
              padding: "16px 20px",
              borderRadius: "14px",
              boxShadow: "var(--shadow-sm)",
              border: "1px solid #e2e8f0",
              marginBottom: "20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search by patient, doctor, date, or status..."
            />
            <span style={{ fontSize: "13px", fontWeight: "600", color: "#64748b" }}>
              Showing {sortedAppointments.length} of {appointments.length} appointments
            </span>
          </div>
        )}
        {loading ? (
          <LoadingSkeleton type="table" />
        ) : (
          <table className="appt-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {sortedAppointments.map((a) => (
                <tr key={a.appointment_id}>
                  <td>{a.patient_name}</td>
                  <td>{a.doctor_name}</td>
                  <td>{formatDate(a.appointment_date)}</td>
                  <td>{a.appointment_time}</td>
                  <td>
                    <span
                      className={`status-badge ${getStatusClass(a.status)}`}
                    >
                      {a.status === "Reschedule_Pending_Receptionist"
                        ? "⚠ Action Req (Patient Proposed)"
                        : a.status === "Reschedule_Pending_Patient"
                          ? "⏳ Waiting for Patient"
                          : a.status}
                    </span>
                    {a.status === "Rejected" && a.rejection_reason && (
                      <div
                        style={{
                          fontSize: "11px",
                          color: "#666",
                          marginTop: "4px",
                        }}
                      >
                        Reason: {a.rejection_reason}
                      </div>
                    )}
                  </td>
                  <td>
                    {a.status !== "Completed" && a.status !== "Rejected" ? (
                      <div
                        style={{
                          display: "flex",
                          gap: "8px",
                          flexWrap: "wrap",
                        }}
                      >
                        {a.status !== "Confirmed" && (
                          <button
                            className="confirm"
                            onClick={() => confirmAppt(a.appointment_id)}
                          >
                            <i className="fas fa-check"></i> Confirm
                          </button>
                        )}
                        <button
                          className="reschedule"
                          onClick={() =>
                            rescheduleAppt(a.appointment_id, a.doctor_id)
                          }
                        >
                          <i className="fas fa-clock"></i>{" "}
                          {a.status === "Reschedule_Pending_Receptionist"
                            ? "Review Request"
                            : "Reschedule"}
                        </button>
                        <button
                          className="reject"
                          onClick={() => rejectAppt(a.appointment_id)}
                        >
                          <i className="fas fa-times"></i> Reject
                        </button>
                      </div>
                    ) : (
                      <span
                        style={{
                          color: "#aaa",
                          fontSize: "13px",
                          fontWeight: "bold",
                        }}
                      >
                        <i className="fas fa-lock"></i> Record Closed (
                        {a.status})
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
};

export default ManageAppointments;
