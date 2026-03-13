/**
 * Component: PharmacistPrescriptions
 * Description: Renders the PharmacistPrescriptions UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api";

const PharmacistPrescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllPrescriptions();
  }, []);

  const fetchAllPrescriptions = async () => {
    try {
      const res = await API.get("/getAllPrescriptions");
      if (res.data.success) {
        setPrescriptions(res.data.prescriptions);
      }
    } catch (err) {
      console.error("Failed to load prescriptions", err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = prescriptions.filter(
    (p) =>
      p.patient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.patient_email?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const formatDate = (isoStr) => {
    if (!isoStr) return "";
    const [year, month, day] = isoStr.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (timeStr) => {
    if (!timeStr) return "";
    return timeStr.substring(0, 5); // HH:MM
  };

  // Calculate units per day based on dosage schedule
  const calculateUnitsPerDay = (medicine) => {
    let units = 0;
    if (medicine.morning) units++;
    if (medicine.afternoon) units++;
    if (medicine.night) units++;
    return units;
  };

  // Calculate total units
  const calculateTotalUnits = (medicine) => {
    const unitsPerDay = calculateUnitsPerDay(medicine);
    const duration = parseInt(medicine.duration) || 0;
    return unitsPerDay * duration;
  };

  return (
    <>
      <div className="header" style={{ background: "#7c3aed" }}>
        <div>
          <i className="fas fa-file-prescription"></i> Verify Prescriptions
        </div>
        <div className="header-actions">
          <Link to="/pharmacist-dashboard">
            <i className="fas fa-arrow-left"></i> Back
          </Link>
        </div>
      </div>

      <div className="container" style={{ maxWidth: "1200px" }}>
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
            placeholder="Search by Patient Name or Email..."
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
          <p style={{ textAlign: "center" }}>Loading prescriptions...</p>
        ) : (
          <div style={{ display: "grid", gap: "20px" }}>
            {filtered.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "60px 20px",
                  background: "white",
                  borderRadius: "16px",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                }}
              >
                <i
                  className="fas fa-check-circle"
                  style={{
                    fontSize: "64px",
                    color: "#10b981",
                    marginBottom: "20px",
                  }}
                ></i>
                <h3 style={{ color: "#111827", marginBottom: "10px" }}>
                  All Caught Up!
                </h3>
                <p style={{ color: "#6b7280", fontSize: "16px" }}>
                  No pending prescriptions to process.
                </p>
              </div>
            ) : (
              filtered.map((p) => (
                <div
                  key={p.id}
                  style={{
                    background: "white",
                    padding: "24px",
                    borderRadius: "16px",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    border: "1px solid #f3f4f6",
                    transition: "all 0.2s",
                    cursor: "pointer",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow =
                      "0 10px 15px -3px rgba(0, 0, 0, 0.1)";
                    e.currentTarget.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow =
                      "0 4px 6px -1px rgba(0, 0, 0, 0.1)";
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  {/* Header Section */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: "20px",
                      paddingBottom: "15px",
                      borderBottom: "2px solid #f3f4f6",
                    }}
                  >
                    <div>
                      <h3
                        style={{
                          margin: 0,
                          color: "#111827",
                          fontSize: "20px",
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                        }}
                      >
                        <i
                          className="fas fa-user-circle"
                          style={{ color: "#7c3aed" }}
                        ></i>
                        {p.patient_name}
                      </h3>
                      <div
                        style={{
                          color: "#6b7280",
                          fontSize: "14px",
                          marginTop: "4px",
                          marginLeft: "30px",
                        }}
                      >
                        <i className="far fa-envelope"></i> {p.patient_email}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div
                        style={{
                          fontWeight: "700",
                          color: "#4b5563",
                          fontSize: "16px",
                        }}
                      >
                        <i
                          className="fas fa-user-md"
                          style={{ color: "#7c3aed", marginRight: "6px" }}
                        ></i>
                        Dr. {p.doctor_name}
                      </div>
                      <div
                        style={{
                          fontSize: "13px",
                          color: "#9ca3af",
                          marginTop: "4px",
                        }}
                      >
                        <i className="far fa-calendar"></i>{" "}
                        {formatDate(p.appointment_date)} •{" "}
                        <i className="far fa-clock"></i>{" "}
                        {formatTime(p.appointment_time)}
                      </div>
                    </div>
                  </div>

                  {/* Diagnosis Section */}
                  <div
                    style={{
                      background:
                        "linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)",
                      padding: "15px",
                      borderRadius: "12px",
                      marginBottom: "20px",
                      border: "1px solid #fbbf24",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "11px",
                        fontWeight: "800",
                        color: "#92400e",
                        textTransform: "uppercase",
                        marginBottom: "6px",
                        letterSpacing: "0.5px",
                      }}
                    >
                      <i className="fas fa-stethoscope"></i> Diagnosis
                    </div>
                    <div
                      style={{
                        fontWeight: "600",
                        color: "#78350f",
                        fontSize: "15px",
                      }}
                    >
                      {p.diagnosis}
                    </div>
                  </div>

                  {/* Medicines Table */}
                  <div
                    style={{
                      border: "1px solid #e2e8f0",
                      borderRadius: "12px",
                      overflow: "hidden",
                      marginBottom: "15px",
                    }}
                  >
                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        fontSize: "14px",
                      }}
                    >
                      <thead>
                        <tr
                          style={{
                            background:
                              "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
                            color: "white",
                            textAlign: "left",
                          }}
                        >
                          <th style={{ padding: "12px", fontWeight: "600" }}>
                            Medicine
                          </th>
                          <th style={{ padding: "12px", fontWeight: "600" }}>
                            Dosage Schedule
                          </th>
                          <th
                            style={{
                              padding: "12px",
                              fontWeight: "600",
                              textAlign: "center",
                            }}
                          >
                            Units/Day
                          </th>
                          <th
                            style={{
                              padding: "12px",
                              fontWeight: "600",
                              textAlign: "center",
                            }}
                          >
                            Duration
                          </th>
                          <th
                            style={{
                              padding: "12px",
                              fontWeight: "600",
                              textAlign: "center",
                            }}
                          >
                            Total Units
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {p.structured_prescription ? (
                          JSON.parse(p.structured_prescription).map(
                            (med, idx) => {
                              const unitsPerDay = calculateUnitsPerDay(med);
                              const totalUnits = calculateTotalUnits(med);
                              return (
                                <tr
                                  key={idx}
                                  style={{
                                    borderTop:
                                      idx > 0 ? "1px solid #f1f5f9" : "none",
                                  }}
                                >
                                  <td
                                    style={{
                                      padding: "12px",
                                      fontWeight: "700",
                                      color: "#1e293b",
                                    }}
                                  >
                                    {med.name}
                                  </td>
                                  <td style={{ padding: "12px" }}>
                                    <div
                                      style={{
                                        display: "flex",
                                        gap: "6px",
                                        flexWrap: "wrap",
                                      }}
                                    >
                                      {med.morning && (
                                        <span
                                          style={{
                                            color: "#ea580c",
                                            background: "#ffedd5",
                                            padding: "3px 10px",
                                            borderRadius: "6px",
                                            fontSize: "11px",
                                            border: "1px solid #fed7aa",
                                            fontWeight: "600",
                                          }}
                                        >
                                          <i className="fas fa-sun"></i>{" "}
                                          {med.morning}
                                        </span>
                                      )}
                                      {med.afternoon && (
                                        <span
                                          style={{
                                            color: "#2563eb",
                                            background: "#dbeafe",
                                            padding: "3px 10px",
                                            borderRadius: "6px",
                                            fontSize: "11px",
                                            border: "1px solid #bfdbfe",
                                            fontWeight: "600",
                                          }}
                                        >
                                          <i className="fas fa-cloud-sun"></i>{" "}
                                          {med.afternoon}
                                        </span>
                                      )}
                                      {med.night && (
                                        <span
                                          style={{
                                            color: "#7c3aed",
                                            background: "#f5f3ff",
                                            padding: "3px 10px",
                                            borderRadius: "6px",
                                            fontSize: "11px",
                                            border: "1px solid #ddd6fe",
                                            fontWeight: "600",
                                          }}
                                        >
                                          <i className="fas fa-moon"></i>{" "}
                                          {med.night}
                                        </span>
                                      )}
                                      {!med.morning &&
                                        !med.afternoon &&
                                        !med.night && (
                                          <span style={{ color: "#9ca3af" }}>
                                            -
                                          </span>
                                        )}
                                    </div>
                                  </td>
                                  <td
                                    style={{
                                      padding: "12px",
                                      textAlign: "center",
                                    }}
                                  >
                                    <span
                                      style={{
                                        background: "#e0e7ff",
                                        color: "#4338ca",
                                        padding: "4px 12px",
                                        borderRadius: "20px",
                                        fontWeight: "700",
                                        fontSize: "13px",
                                      }}
                                    >
                                      {unitsPerDay}
                                    </span>
                                  </td>
                                  <td
                                    style={{
                                      padding: "12px",
                                      textAlign: "center",
                                      fontWeight: "600",
                                    }}
                                  >
                                    {med.duration} Days
                                  </td>
                                  <td
                                    style={{
                                      padding: "12px",
                                      textAlign: "center",
                                    }}
                                  >
                                    <span
                                      style={{
                                        background: "#dcfce7",
                                        color: "#166534",
                                        padding: "4px 12px",
                                        borderRadius: "20px",
                                        fontWeight: "700",
                                        fontSize: "13px",
                                      }}
                                    >
                                      {totalUnits} units
                                    </span>
                                  </td>
                                </tr>
                              );
                            },
                          )
                        ) : (
                          <tr>
                            <td
                              colSpan="5"
                              style={{
                                padding: "15px",
                                color: "#6b7280",
                                whiteSpace: "pre-wrap",
                              }}
                            >
                              {p.prescription}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Required Tests */}
                  {p.required_tests && (
                    <div
                      style={{
                        marginTop: "15px",
                        padding: "12px",
                        background: "#fef2f2",
                        borderRadius: "8px",
                        border: "1px solid #fecaca",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "13px",
                          color: "#dc2626",
                          fontWeight: "600",
                        }}
                      >
                        <i className="fas fa-vial"></i> Required Tests:{" "}
                        {p.required_tests}
                      </span>
                    </div>
                  )}

                  {/* Action Button */}
                  <div
                    style={{
                      marginTop: "20px",
                      borderTop: "1px solid #f1f5f9",
                      paddingTop: "15px",
                      textAlign: "right",
                    }}
                  >
                    <Link
                      to={`/issue-medicines/${p.id}`}
                      className="btn btn-primary"
                      style={{
                        background:
                          "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
                        padding: "12px 24px",
                        fontSize: "15px",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "10px",
                        fontWeight: "600",
                        boxShadow: "0 4px 6px -1px rgba(124, 58, 237, 0.3)",
                        transition: "all 0.2s",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "scale(1.05)";
                        e.currentTarget.style.boxShadow =
                          "0 10px 15px -3px rgba(124, 58, 237, 0.4)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "scale(1)";
                        e.currentTarget.style.boxShadow =
                          "0 4px 6px -1px rgba(124, 58, 237, 0.3)";
                      }}
                    >
                      <i className="fas fa-hand-holding-medical"></i> Issue
                      Medicines & Generate Bill
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default PharmacistPrescriptions;
