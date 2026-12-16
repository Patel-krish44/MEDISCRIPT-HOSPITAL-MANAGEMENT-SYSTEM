/**
 * Component: DoctorAppointments
 * Description: Renders the DoctorAppointments UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api";
import Avatar from "../components/Avatar";
import LoadingSkeleton from "../components/LoadingSkeleton";
import EmptyState from "../components/EmptyState";

const DoctorAppointments = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  // Get today's date without timezone issues
  const getTodayString = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  const [date, setDate] = useState(getTodayString());
  const [loading, setLoading] = useState(true);

  const doctorId = user?.id || localStorage.getItem("user_id");

  useEffect(() => {
    loadAppointments();
  }, [date]);

  const loadAppointments = async () => {
    setLoading(true);
    try {
      const res = await API.post("/getDoctorTodayAppointments", {
        doctor_id: doctorId,
        date: date,
      });
      if (res.data.success) {
        setAppointments(res.data.appointments);
      } else {
        setAppointments([]);
      }
    } catch (err) {
      console.error("Failed to load appointments", err);
    } finally {
      setLoading(false);
    }
  };

  const canStartSession = (appointmentTime, appointmentDate) => {
    const now = new Date();

    // Check if the appointment is today (using local date comparison)
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    // Parse appointment date to get local date string
    const apptDate = new Date(appointmentDate);
    const apptDateStr = `${apptDate.getFullYear()}-${String(apptDate.getMonth() + 1).padStart(2, "0")}-${String(apptDate.getDate()).padStart(2, "0")}`;

    if (todayStr !== apptDateStr) {
      return {
        allowed: false,
        message: "Session can only be started on appointment date",
      };
    }

    // Parse appointment time
    const [hours, minutes] = appointmentTime.split(":").map(Number);
    const apptStartTime = new Date(now);
    apptStartTime.setHours(hours, minutes, 0, 0);

    // Calculate time window: 20 mins before to 90 mins after
    const startWindow = new Date(apptStartTime);
    startWindow.setMinutes(startWindow.getMinutes() - 20);

    const endWindow = new Date(apptStartTime);
    endWindow.setMinutes(endWindow.getMinutes() + 90);

    if (now < startWindow) {
      const availableTime = startWindow.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
      return {
        allowed: false,
        message: `Session available from ${availableTime}`,
      };
    }

    if (now > endWindow) {
      return { allowed: false, message: "Session time window has expired" };
    }

    return { allowed: true, message: "" };
  };

  const openSession = (
    appointmentId,
    patientId,
    appointmentTime,
    appointmentDate,
  ) => {
    const validation = canStartSession(appointmentTime, appointmentDate);

    if (!validation.allowed) {
      alert(validation.message);
      return;
    }

    localStorage.setItem("active_appointment", appointmentId);
    localStorage.setItem("active_patient", patientId);
    navigate("/patient-session");
  };

  return (
    <>
      <div className="header">
        <div>
          <i className="fas fa-user-md"></i> Today's Appointments
        </div>
        <div className="header-actions">
          <Link to="/doctor-dashboard">
            <i className="fas fa-arrow-left"></i> Back
          </Link>
        </div>
      </div>
      <div className="container">
        <div
          style={{
            background: "white",
            padding: "18px 22px",
            borderRadius: "14px",
            boxShadow: "var(--shadow-sm)",
            border: "1px solid #e2e8f0",
            marginBottom: "24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontWeight: "600",
              color: "#1e293b",
            }}
          >
            <i className="fas fa-calendar-day" style={{ color: "#4f46e5" }}></i>
            <span>Select Date:</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              style={{
                padding: "9px 14px",
                fontSize: "14px",
                borderRadius: "10px",
                border: "1.5px solid #e2e8f0",
                background: "#f8fafc",
              }}
            />
          </label>
          <span style={{ fontSize: "13px", color: "#64748b", fontWeight: "600" }}>
            {appointments.length} appointment{appointments.length === 1 ? "" : "s"}
          </span>
        </div>

        {loading ? (
          <LoadingSkeleton type="table" />
        ) : appointments.length === 0 ? (
          <EmptyState
            icon="calendar-day"
            title="No appointments for this date"
            description="Select another date above to view scheduled patient sessions."
          />
        ) : (
          <table className="appt-table">
            <thead>
              <tr>
                <th>Patient Name</th>
                <th>Time</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a.appointment_id}>
                  <td>
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 10 }}
                    >
                      <Avatar
                        name={a.patient_name}
                        profileImage={a.patient_image}
                        size={38}
                      />
                      <span style={{ fontWeight: 600 }}>{a.patient_name}</span>
                    </div>
                  </td>
                  <td>{a.appointment_time}</td>
                  <td>
                    <button
                      className="confirm"
                      onClick={() =>
                        openSession(
                          a.appointment_id,
                          a.patient_id,
                          a.appointment_time,
                          a.appointment_date,
                        )
                      }
                    >
                      <i className="fas fa-stethoscope"></i> Start Session
                    </button>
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

export default DoctorAppointments;
