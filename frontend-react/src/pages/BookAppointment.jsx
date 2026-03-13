/**
 * Component: BookAppointment
 * Description: Renders the BookAppointment UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api";
import Avatar from "../components/Avatar";

const BookAppointment = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [specialization, setSpecialization] = useState("");
  const [experience, setExperience] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    loadDoctors();
  }, []);

  const loadDoctors = async () => {
    setLoading(true);
    try {
      let url = "/getDoctors?";
      if (specialization) url += `specialization=${specialization}&`;
      if (experience) url += `experience=${experience}`;

      const res = await API.get(url);
      if (res.data.success) {
        setDoctors(res.data.doctors);
      } else {
        setDoctors([]);
      }
    } catch (err) {
      console.error("Failed to load doctors", err);
    } finally {
      setLoading(false);
    }
  };

  const openBooking = (doctorId) => {
    localStorage.setItem("selected_doctor", doctorId);
    navigate("/book-slot");
  };

  return (
    <>
      <div className="header">
        <div>
          <i className="fas fa-calendar-plus"></i> Book Appointment
        </div>
        <div className="header-actions">
          <Link to="/patient-dashboard">
            <i className="fas fa-arrow-left"></i> Back
          </Link>
        </div>
      </div>
      <div className="container">
        {/* Filter Section */}
        <div
          style={{
            background: "var(--surface-elevated)",
            padding: "1.5rem",
            borderRadius: "var(--radius-xl)",
            marginBottom: "2rem",
            boxShadow: "var(--shadow-md)",
            border: "1px solid rgba(255, 255, 255, 0.5)",
          }}
        >
          <h3
            style={{
              marginBottom: "1rem",
              color: "var(--text-primary)",
              fontSize: "1.1rem",
              fontWeight: "600",
            }}
          >
            <i
              className="fas fa-filter"
              style={{ marginRight: "0.5rem", color: "var(--primary-solid)" }}
            ></i>
            Filter Doctors
          </h3>
          <div
            style={{
              display: "flex",
              gap: "1rem",
              flexWrap: "wrap",
              alignItems: "flex-end",
            }}
          >
            <div style={{ flex: "1", minWidth: "200px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "0.5rem",
                  fontSize: "0.9rem",
                  fontWeight: "500",
                  color: "var(--text-secondary)",
                }}
              >
                <i
                  className="fas fa-stethoscope"
                  style={{ marginRight: "0.5rem" }}
                ></i>
                Specialization
              </label>
              <select
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  borderRadius: "var(--radius-lg)",
                  border: "2px solid rgba(226, 232, 240, 0.5)",
                }}
              >
                <option value="">All Specializations</option>
                <option value="General Physician">General Physician</option>
                <option value="Cardiologist">Cardiologist (Heart)</option>
                <option value="Dermatologist">Dermatologist (Skin)</option>
                <option value="Neurologist">
                  Neurologist (Brain & Nerves)
                </option>
                <option value="Orthopedic">Orthopedic (Bones & Joints)</option>
                <option value="Pediatrician">Pediatrician (Children)</option>
                <option value="Gynecologist">
                  Gynecologist (Women's Health)
                </option>
                <option value="Psychiatrist">
                  Psychiatrist (Mental Health)
                </option>
                <option value="ENT Specialist">
                  ENT Specialist (Ear, Nose, Throat)
                </option>
                <option value="Ophthalmologist">Ophthalmologist (Eye)</option>
                <option value="Dentist">Dentist (Dental)</option>
                <option value="Gastroenterologist">
                  Gastroenterologist (Digestive System)
                </option>
                <option value="Urologist">Urologist (Urinary System)</option>
                <option value="Pulmonologist">Pulmonologist (Lungs)</option>
                <option value="Endocrinologist">
                  Endocrinologist (Hormones & Diabetes)
                </option>
                <option value="Nephrologist">Nephrologist (Kidney)</option>
                <option value="Oncologist">Oncologist (Cancer)</option>
                <option value="Radiologist">Radiologist (Imaging)</option>
                <option value="Anesthesiologist">Anesthesiologist</option>
                <option value="Surgeon">General Surgeon</option>
              </select>
            </div>
            <div style={{ flex: "1", minWidth: "200px" }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "0.5rem",
                  fontSize: "0.9rem",
                  fontWeight: "500",
                  color: "var(--text-secondary)",
                }}
              >
                <i
                  className="fas fa-award"
                  style={{ marginRight: "0.5rem" }}
                ></i>
                Experience
              </label>
              <select
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                style={{
                  width: "100%",
                  padding: "0.75rem",
                  borderRadius: "var(--radius-lg)",
                  border: "2px solid rgba(226, 232, 240, 0.5)",
                }}
              >
                <option value="">Any Experience</option>
                <option value="1">1+ years</option>
                <option value="3">3+ years</option>
                <option value="5">5+ years</option>
                <option value="10">10+ years</option>
              </select>
            </div>
            <button
              className="btn btn-primary"
              onClick={loadDoctors}
              style={{ padding: "0.75rem 2rem" }}
            >
              <i
                className="fas fa-search"
                style={{ marginRight: "0.5rem" }}
              ></i>
              Apply Filters
            </button>
          </div>
        </div>

        {/* Results Section */}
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
            <p>Loading doctors...</p>
          </div>
        ) : doctors.length === 0 ? (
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
              className="fas fa-user-md"
              style={{
                fontSize: "3rem",
                color: "var(--text-muted)",
                marginBottom: "1rem",
              }}
            ></i>
            <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem" }}>
              No doctors found matching your criteria
            </p>
          </div>
        ) : (
          <>
            <h3
              style={{ marginBottom: "1.5rem", color: "var(--text-primary)" }}
            >
              <i
                className="fas fa-user-doctor"
                style={{ marginRight: "0.5rem", color: "var(--primary-solid)" }}
              ></i>
              Available Doctors ({doctors.length})
            </h3>
            <div className="grid">
              {doctors.map((doc) => (
                <div key={doc.id} className="card">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      marginBottom: "1rem",
                    }}
                  >
                    <Avatar
                      name={doc.name}
                      profileImage={doc.profile_image}
                      size={80}
                      style={{
                        border: "3px solid rgba(99,102,241,0.3)",
                        boxShadow: "0 4px 12px rgba(99,102,241,0.2)",
                      }}
                    />
                  </div>
                  <h3>{doc.name}</h3>
                  <div style={{ marginBottom: "1rem" }}>
                    <p style={{ marginBottom: "0.5rem" }}>
                      <i
                        className="fas fa-stethoscope"
                        style={{
                          marginRight: "0.5rem",
                          color: "var(--primary-solid)",
                          fontSize: "0.9rem",
                        }}
                      ></i>
                      <strong>Specialization:</strong> {doc.specialization}
                    </p>
                    <p style={{ marginBottom: "0.5rem" }}>
                      <i
                        className="fas fa-award"
                        style={{
                          marginRight: "0.5rem",
                          color: "var(--primary-solid)",
                          fontSize: "0.9rem",
                        }}
                      ></i>
                      <strong>Experience:</strong> {doc.experience} years
                    </p>
                    <p style={{ marginBottom: "0.5rem" }}>
                      <i
                        className="fas fa-indian-rupee-sign"
                        style={{
                          marginRight: "0.5rem",
                          color: "var(--primary-solid)",
                          fontSize: "0.9rem",
                        }}
                      ></i>
                      <strong>Fee:</strong> ₹{doc.consultation_fee}
                    </p>
                  </div>
                  <button
                    className="btn btn-primary"
                    onClick={() => openBooking(doc.id)}
                    style={{ marginTop: "0.5rem", width: "100%" }}
                  >
                    <i
                      className="fas fa-calendar-check"
                      style={{ marginRight: "0.5rem" }}
                    ></i>
                    Book Appointment
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default BookAppointment;
