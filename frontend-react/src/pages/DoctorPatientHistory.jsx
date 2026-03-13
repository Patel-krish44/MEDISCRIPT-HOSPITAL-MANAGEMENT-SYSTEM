/**
 * Component: DoctorPatientHistory
 * Description: Renders the DoctorPatientHistory UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api";

const DoctorPatientHistory = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [patientHistory, setPatientHistory] = useState({});
  const [historyLoading, setHistoryLoading] = useState(false);

  const doctorId = user?.id || localStorage.getItem("user_id");

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const res = await API.post("/getDoctorPatients", { doctor_id: doctorId });
      if (res.data.success) {
        setPatients(res.data.patients);
      }
    } catch (err) {
      console.error("Failed to fetch patients", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = async (id) => {
    if (expandedId === id) {
      setExpandedId(null);
    } else {
      setExpandedId(id);
      if (!patientHistory[id]) {
        fetchPatientHistory(id);
      }
    }
  };

  const fetchPatientHistory = async (patientId) => {
    setHistoryLoading(true);
    try {
      const [prescRes, reportsRes] = await Promise.all([
        API.post("/getPatientPrescriptions", { user_id: patientId }),
        API.post("/getPatientReports", { user_id: patientId }),
      ]);

      setPatientHistory((prev) => ({
        ...prev,
        [patientId]: {
          prescriptions: prescRes.data.success
            ? prescRes.data.prescriptions
            : [],
          reports: reportsRes.data.success ? reportsRes.data.reports : [],
        },
      }));
    } catch (err) {
      console.error("Failed to fetch patient history", err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const filteredPatients = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.email.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const cardStyle = {
    background: "white",
    borderRadius: "16px",
    padding: "24px",
    boxShadow:
      "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
    marginBottom: "20px",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    border: "1px solid #f3f4f6",
    overflow: "hidden",
  };

  const detailItemStyle = {
    marginBottom: "15px",
  };

  const labelStyle = {
    fontSize: "12px",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    color: "#6b7280",
    fontWeight: "700",
    marginBottom: "4px",
  };

  const valueStyle = {
    fontSize: "15px",
    color: "#111827",
    fontWeight: "600",
  };

  return (
    <>
      <div className="header" style={{ background: "#2563eb" }}>
        <div>
          <i className="fas fa-users"></i> Patient History
        </div>
        <div className="header-actions">
          <Link to="/doctor-dashboard">
            <i className="fas fa-arrow-left"></i> Back
          </Link>
        </div>
      </div>

      <div className="container" style={{ maxWidth: "1000px" }}>
        <div style={{ marginBottom: "25px", position: "relative" }}>
          <i
            className="fas fa-search"
            style={{
              position: "absolute",
              left: "15px",
              top: "15px",
              color: "#9ca3af",
            }}
          ></i>
          <input
            type="text"
            placeholder="Search patients by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: "100%",
              padding: "12px 12px 12px 45px",
              borderRadius: "10px",
              border: "1px solid #e5e7eb",
              fontSize: "16px",
            }}
          />
        </div>

        {loading ? (
          <p style={{ textAlign: "center", padding: "50px" }}>
            Loading patients...
          </p>
        ) : filteredPatients.length === 0 ? (
          <div
            style={{ textAlign: "center", padding: "50px", color: "#6b7280" }}
          >
            <i
              className="fas fa-user-slash"
              style={{ fontSize: "48px", marginBottom: "15px" }}
            ></i>
            <p>No patients found.</p>
          </div>
        ) : (
          <div>
            {filteredPatients.map((p) => (
              <div
                key={p.id}
                style={{
                  ...cardStyle,
                  transform: expandedId === p.id ? "translateY(-2px)" : "none",
                  borderColor: expandedId === p.id ? "#2563eb" : "#f3f4f6",
                  boxShadow:
                    expandedId === p.id
                      ? "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
                      : cardStyle.boxShadow,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "20px",
                    }}
                  >
                    <div
                      style={{
                        width: "60px",
                        height: "60px",
                        borderRadius: "50%",
                        background:
                          "linear-gradient(135deg, #dbeafe 0%, #eff6ff 100%)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#2563eb",
                        fontSize: "24px",
                        fontWeight: "700",
                        boxShadow: "inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)",
                      }}
                    >
                      {p.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div
                        style={{
                          fontWeight: "800",
                          fontSize: "20px",
                          color: "#111827",
                        }}
                      >
                        {p.name}
                      </div>
                      <div
                        style={{
                          fontSize: "15px",
                          color: "#6b7280",
                          display: "flex",
                          alignItems: "center",
                          gap: "5px",
                        }}
                      >
                        <i
                          className="far fa-envelope"
                          style={{ fontSize: "12px" }}
                        ></i>{" "}
                        {p.email}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: "30px",
                      alignItems: "center",
                    }}
                  >
                    <div
                      style={{
                        textAlign: "right",
                        display: expandedId === p.id ? "none" : "block",
                      }}
                    >
                      <div
                        style={{
                          color: "#9ca3af",
                          textTransform: "uppercase",
                          fontWeight: "800",
                          fontSize: "11px",
                          letterSpacing: "0.05em",
                        }}
                      >
                        Blood Group
                      </div>
                      <div style={{ fontWeight: "700", color: "#1f2937" }}>
                        {p.blood_group || "N/A"}
                      </div>
                    </div>
                    <div
                      style={{
                        textAlign: "right",
                        display: expandedId === p.id ? "none" : "block",
                      }}
                    >
                      <div
                        style={{
                          color: "#9ca3af",
                          textTransform: "uppercase",
                          fontWeight: "800",
                          fontSize: "11px",
                          letterSpacing: "0.05em",
                        }}
                      >
                        Insurance
                      </div>
                      <div style={{ fontWeight: "700", color: "#1f2937" }}>
                        {p.insurance_company || "None"}
                      </div>
                    </div>
                    <button
                      onClick={() => toggleExpand(p.id)}
                      style={{
                        background: expandedId === p.id ? "#fef2f2" : "#f3f4f6",
                        border: "none",
                        padding: "10px 20px",
                        borderRadius: "10px",
                        cursor: "pointer",
                        fontWeight: "700",
                        color: expandedId === p.id ? "#991b1b" : "#374151",
                        transition: "all 0.2s",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      {expandedId === p.id ? (
                        <>
                          Close Details <i className="fas fa-chevron-up"></i>
                        </>
                      ) : (
                        <>
                          View Full History{" "}
                          <i className="fas fa-chevron-down"></i>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {expandedId === p.id && (
                  <div
                    style={{
                      marginTop: "25px",
                      paddingTop: "25px",
                      borderTop: "1px solid #f3f4f6",
                      animation: "fadeIn 0.3s ease-in-out",
                    }}
                  >
                    <style>
                      {`
                                                @keyframes fadeIn {
                                                    from { opacity: 0; transform: translateY(10px); }
                                                    to { opacity: 1; transform: translateY(0); }
                                                }
                                            `}
                    </style>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(3, 1fr)",
                        gap: "20px",
                      }}
                    >
                      <div style={detailItemStyle}>
                        <div style={labelStyle}>
                          <i
                            className="fas fa-tint"
                            style={{ color: "#ef4444", marginRight: "5px" }}
                          ></i>{" "}
                          Blood Group
                        </div>
                        <div style={valueStyle}>
                          {p.blood_group || "Not Specified"}
                        </div>
                      </div>
                      <div style={detailItemStyle}>
                        <div style={labelStyle}>
                          <i
                            className="fas fa-shield-alt"
                            style={{ color: "#10b981", marginRight: "5px" }}
                          ></i>{" "}
                          Insurance Company
                        </div>
                        <div style={valueStyle}>
                          {p.insurance_company || "No Insurance Info"}
                        </div>
                      </div>
                      <div style={detailItemStyle}>
                        <div style={labelStyle}>
                          <i
                            className="fas fa-phone-alt"
                            style={{ color: "#2563eb", marginRight: "5px" }}
                          ></i>{" "}
                          Emergency Contact
                        </div>
                        <div style={valueStyle}>
                          {p.emergency_contact || "None Provided"}
                        </div>
                      </div>
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "30px",
                        marginTop: "10px",
                      }}
                    >
                      <div
                        style={{
                          background: "#fff7ed",
                          padding: "20px",
                          borderRadius: "12px",
                          border: "1px solid #ffedd5",
                        }}
                      >
                        <div style={{ ...labelStyle, color: "#9a3412" }}>
                          <i
                            className="fas fa-exclamation-triangle"
                            style={{ marginRight: "5px" }}
                          ></i>{" "}
                          Allergies
                        </div>
                        <div style={{ ...valueStyle, color: "#7c2d12" }}>
                          {p.allergies || "No known allergies"}
                        </div>
                      </div>
                      <div
                        style={{
                          background: "#f0f9ff",
                          padding: "20px",
                          borderRadius: "12px",
                          border: "1px solid #e0f2fe",
                        }}
                      >
                        <div style={{ ...labelStyle, color: "#0369a1" }}>
                          <i
                            className="fas fa-notes-medical"
                            style={{ marginRight: "5px" }}
                          ></i>{" "}
                          Medical Conditions
                        </div>
                        <div style={{ ...valueStyle, color: "#0c4a6e" }}>
                          {p.medical_conditions ||
                            "No chronic conditions reported"}
                        </div>
                      </div>
                    </div>

                    {/* Visit History Section */}
                    <div style={{ marginTop: "40px" }}>
                      <h3
                        style={{
                          fontSize: "18px",
                          color: "#1f2937",
                          marginBottom: "20px",
                          borderBottom: "2px solid #f3f4f6",
                          paddingBottom: "12px",
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                        }}
                      >
                        <i
                          className="fas fa-history"
                          style={{ color: "#6366f1" }}
                        ></i>{" "}
                        Past Appointments & Prescriptions
                      </h3>

                      {historyLoading && !patientHistory[p.id] ? (
                        <div style={{ textAlign: "center", padding: "20px" }}>
                          <i
                            className="fas fa-circle-notch fa-spin"
                            style={{ fontSize: "24px", color: "#6366f1" }}
                          ></i>
                          <p style={{ marginTop: "10px", color: "#6b7280" }}>
                            Fetching session records...
                          </p>
                        </div>
                      ) : patientHistory[p.id]?.prescriptions?.length > 0 ? (
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "20px",
                          }}
                        >
                          {patientHistory[p.id].prescriptions.map(
                            (visit, idx) => (
                              <div
                                key={idx}
                                style={{
                                  background: "#f8fafc",
                                  padding: "24px",
                                  borderRadius: "16px",
                                  borderLeft: "5px solid #6366f1",
                                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                                }}
                              >
                                <div
                                  style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    marginBottom: "15px",
                                  }}
                                >
                                  <div
                                    style={{
                                      fontSize: "15px",
                                      fontWeight: "700",
                                      color: "#1e293b",
                                    }}
                                  >
                                    <i
                                      className="far fa-calendar-alt"
                                      style={{
                                        marginRight: "5px",
                                        color: "#6366f1",
                                      }}
                                    ></i>
                                    {new Date(
                                      visit.appointment_date,
                                    ).toLocaleDateString(undefined, {
                                      weekday: "short",
                                      year: "numeric",
                                      month: "short",
                                      day: "numeric",
                                    })}{" "}
                                    at {visit.appointment_time}
                                  </div>
                                  <div
                                    style={{
                                      fontSize: "13px",
                                      background: "#e0e7ff",
                                      color: "#4338ca",
                                      padding: "4px 10px",
                                      borderRadius: "6px",
                                      fontWeight: "600",
                                    }}
                                  >
                                    Doctor: {visit.doctor_name}
                                  </div>
                                </div>
                                <div
                                  style={{
                                    display: "grid",
                                    gridTemplateColumns: "1fr 1fr",
                                    gap: "25px",
                                    marginBottom: "15px",
                                  }}
                                >
                                  <div>
                                    <div
                                      style={{
                                        fontSize: "11px",
                                        fontWeight: "800",
                                        color: "#94a3b8",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.05em",
                                      }}
                                    >
                                      Diagnosis
                                    </div>
                                    <div
                                      style={{
                                        color: "#334155",
                                        fontWeight: "700",
                                        fontSize: "15px",
                                        marginTop: "4px",
                                      }}
                                    >
                                      {visit.diagnosis}
                                    </div>
                                  </div>
                                  <div>
                                    <div
                                      style={{
                                        fontSize: "11px",
                                        fontWeight: "800",
                                        color: "#94a3b8",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.05em",
                                      }}
                                    >
                                      Required Tests
                                    </div>
                                    <div
                                      style={{
                                        color: "#b91c1c",
                                        fontWeight: "700",
                                        fontSize: "15px",
                                        marginTop: "4px",
                                      }}
                                    >
                                      {visit.required_tests ||
                                        "No Tests Requested"}
                                    </div>
                                  </div>
                                </div>
                                <div style={{ marginTop: "15px" }}>
                                  <div
                                    style={{
                                      fontSize: "11px",
                                      fontWeight: "800",
                                      color: "#94a3b8",
                                      textTransform: "uppercase",
                                      letterSpacing: "0.05em",
                                    }}
                                  >
                                    Prescription / Medicines
                                  </div>
                                  <div
                                    style={{
                                      background: "white",
                                      padding: "15px",
                                      borderRadius: "10px",
                                      marginTop: "8px",
                                      border: "1px solid #e2e8f0",
                                      color: "#065f46",
                                      fontSize: "14px",
                                      lineHeight: "1.6",
                                      fontWeight: "500",
                                    }}
                                  >
                                    {visit.structured_prescription ? (
                                      <div style={{ overflowX: "auto" }}>
                                        <table
                                          style={{
                                            width: "100%",
                                            borderCollapse: "collapse",
                                            marginTop: "10px",
                                          }}
                                        >
                                          <thead>
                                            <tr
                                              style={{
                                                background: "#f8fafc",
                                                textAlign: "left",
                                                borderBottom:
                                                  "2px solid #e2e8f0",
                                              }}
                                            >
                                              <th
                                                style={{
                                                  padding: "10px",
                                                  color: "#64748b",
                                                  fontSize: "12px",
                                                }}
                                              >
                                                Medicine
                                              </th>
                                              <th
                                                style={{
                                                  padding: "10px",
                                                  color: "#64748b",
                                                  fontSize: "12px",
                                                }}
                                              >
                                                Morning
                                              </th>
                                              <th
                                                style={{
                                                  padding: "10px",
                                                  color: "#64748b",
                                                  fontSize: "12px",
                                                }}
                                              >
                                                Afternoon
                                              </th>
                                              <th
                                                style={{
                                                  padding: "10px",
                                                  color: "#64748b",
                                                  fontSize: "12px",
                                                }}
                                              >
                                                Night
                                              </th>
                                              <th
                                                style={{
                                                  padding: "10px",
                                                  color: "#64748b",
                                                  fontSize: "12px",
                                                }}
                                              >
                                                Duration
                                              </th>
                                            </tr>
                                          </thead>
                                          <tbody>
                                            {JSON.parse(
                                              visit.structured_prescription,
                                            ).map((med, mIdx) => (
                                              <tr
                                                key={mIdx}
                                                style={{
                                                  borderBottom:
                                                    "1px solid #f1f5f9",
                                                }}
                                              >
                                                <td
                                                  style={{
                                                    padding: "10px",
                                                    fontWeight: "700",
                                                    color: "#1e293b",
                                                  }}
                                                >
                                                  {med.name}
                                                </td>
                                                <td style={{ padding: "10px" }}>
                                                  {med.morning ? (
                                                    <span
                                                      style={{
                                                        color: "#059669",
                                                        background: "#ecfdf5",
                                                        padding: "2px 6px",
                                                        borderRadius: "4px",
                                                        fontSize: "11px",
                                                      }}
                                                    >
                                                      {med.morning}
                                                    </span>
                                                  ) : (
                                                    "-"
                                                  )}
                                                </td>
                                                <td style={{ padding: "10px" }}>
                                                  {med.afternoon ? (
                                                    <span
                                                      style={{
                                                        color: "#059669",
                                                        background: "#ecfdf5",
                                                        padding: "2px 6px",
                                                        borderRadius: "4px",
                                                        fontSize: "11px",
                                                      }}
                                                    >
                                                      {med.afternoon}
                                                    </span>
                                                  ) : (
                                                    "-"
                                                  )}
                                                </td>
                                                <td style={{ padding: "10px" }}>
                                                  {med.night ? (
                                                    <span
                                                      style={{
                                                        color: "#059669",
                                                        background: "#ecfdf5",
                                                        padding: "2px 6px",
                                                        borderRadius: "4px",
                                                        fontSize: "11px",
                                                      }}
                                                    >
                                                      {med.night}
                                                    </span>
                                                  ) : (
                                                    "-"
                                                  )}
                                                </td>
                                                <td
                                                  style={{
                                                    padding: "10px",
                                                    fontWeight: "600",
                                                  }}
                                                >
                                                  {med.duration} Days
                                                </td>
                                              </tr>
                                            ))}
                                          </tbody>
                                        </table>
                                      </div>
                                    ) : (
                                      <div
                                        style={{
                                          whiteSpace: "pre-wrap",
                                          color: "#065f46",
                                          fontSize: "14px",
                                          lineHeight: "1.6",
                                          fontWeight: "500",
                                        }}
                                      >
                                        {visit.prescription}
                                      </div>
                                    )}
                                  </div>
                                </div>
                                {visit.notes && (
                                  <div
                                    style={{
                                      marginTop: "15px",
                                      fontSize: "14px",
                                      color: "#64748b",
                                      background: "#f1f5f9",
                                      padding: "10px 15px",
                                      borderRadius: "8px",
                                      borderLeft: "3px solid #cbd5e1",
                                    }}
                                  >
                                    <strong style={{ color: "#475569" }}>
                                      Note:
                                    </strong>{" "}
                                    {visit.notes}
                                  </div>
                                )}
                              </div>
                            ),
                          )}
                        </div>
                      ) : (
                        <div
                          style={{
                            textAlign: "center",
                            padding: "30px",
                            background: "#f9fafb",
                            borderRadius: "12px",
                            border: "1px dashed #d1d5db",
                          }}
                        >
                          <i
                            className="fas fa-folder-open"
                            style={{
                              fontSize: "30px",
                              color: "#9ca3af",
                              marginBottom: "10px",
                            }}
                          ></i>
                          <p style={{ color: "#6b7280" }}>
                            No previous medical records found for this patient.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Reports Section */}
                    {patientHistory[p.id]?.reports?.length > 0 && (
                      <div style={{ marginTop: "40px" }}>
                        <h3
                          style={{
                            fontSize: "18px",
                            color: "#1f2937",
                            marginBottom: "20px",
                            borderBottom: "2px solid #f3f4f6",
                            paddingBottom: "12px",
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                          }}
                        >
                          <i
                            className="fas fa-file-medical-alt"
                            style={{ color: "#10b981" }}
                          ></i>{" "}
                          Medical Reports & Lab Results
                        </h3>
                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns:
                              "repeat(auto-fill, minmax(280px, 1fr))",
                            gap: "15px",
                          }}
                        >
                          {patientHistory[p.id].reports.map((report, idx) => (
                            <a
                              key={idx}
                              href={`http://localhost:5000/uploads/${report.report_file}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{
                                textDecoration: "none",
                                display: "flex",
                                alignItems: "center",
                                gap: "15px",
                                padding: "15px",
                                background: "white",
                                borderRadius: "12px",
                                border: "1px solid #e2e8f0",
                                transition: "all 0.2s",
                                boxShadow: "0 2px 4px rgba(0,0,0,0.05)",
                              }}
                              onMouseOver={(e) => {
                                e.currentTarget.style.borderColor = "#10b981";
                                e.currentTarget.style.transform =
                                  "translateY(-2px)";
                              }}
                              onMouseOut={(e) => {
                                e.currentTarget.style.borderColor = "#e2e8f0";
                                e.currentTarget.style.transform =
                                  "translateY(0)";
                              }}
                            >
                              <div
                                style={{
                                  width: "45px",
                                  height: "45px",
                                  borderRadius: "10px",
                                  background: "#ecfdf5",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  color: "#059669",
                                }}
                              >
                                <i
                                  className="fas fa-file-pdf"
                                  style={{ fontSize: "20px" }}
                                ></i>
                              </div>
                              <div style={{ overflow: "hidden" }}>
                                <div
                                  style={{
                                    fontWeight: "700",
                                    color: "#1e293b",
                                    fontSize: "14px",
                                    whiteSpace: "nowrap",
                                    overflow: "hidden",
                                    textOverflow: "ellipsis",
                                  }}
                                >
                                  {report.report_name}
                                </div>
                                <div
                                  style={{
                                    fontSize: "12px",
                                    color: "#64748b",
                                    marginTop: "2px",
                                  }}
                                >
                                  {new Date(
                                    report.uploaded_at,
                                  ).toLocaleDateString()}{" "}
                                  • Dr. {report.doctor_name || "System"}
                                </div>
                              </div>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default DoctorPatientHistory;
