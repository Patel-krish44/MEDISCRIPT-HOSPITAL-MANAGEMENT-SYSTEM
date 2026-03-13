/**
 * Component: MyPrescriptions
 * Description: Renders the MyPrescriptions UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api";

const MyPrescriptions = () => {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPrescriptions = async () => {
      try {
        const res = await API.post("/getPatientPrescriptions", {
          user_id: user.id,
        });
        if (res.data.success) {
          setPrescriptions(res.data.prescriptions);
        }
      } catch (err) {
        console.error("Failed to load prescriptions", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPrescriptions();
  }, [user.id]);

  const formatDate = (isoStr) => {
    return new Date(isoStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <>
      <div className="header">
        <div>
          <i className="fas fa-file-prescription"></i> My Prescriptions
        </div>
        <div className="header-actions">
          <Link to="/patient-dashboard">
            <i className="fas fa-arrow-left"></i> Back
          </Link>
        </div>
      </div>

      <div className="container">
        {loading ? (
          <p>Loading...</p>
        ) : (
          <>
            {prescriptions.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "50px",
                  color: "#6b7280",
                }}
              >
                <i
                  className="fas fa-file-medical"
                  style={{ fontSize: "48px", marginBottom: "20px" }}
                ></i>
                <p>No prescriptions found.</p>
              </div>
            ) : (
              <div style={{ display: "grid", gap: "20px" }}>
                {prescriptions.map((p) => (
                  <div
                    key={p.id}
                    style={{
                      background: "white",
                      padding: "25px",
                      borderRadius: "12px",
                      boxShadow: "0 4px 6px rgba(0,0,0,0.05)",
                      borderLeft: "5px solid #2563eb",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: "15px",
                      }}
                    >
                      <div>
                        <h3 style={{ margin: 0, color: "#1f2937" }}>
                          Dr. {p.doctor_name}
                        </h3>
                        <div style={{ color: "#6b7280", fontSize: "14px" }}>
                          <i className="fas fa-calendar-alt"></i>{" "}
                          {formatDate(p.created_at)}
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <span
                          style={{
                            background: "#dbeafe",
                            color: "#1e40af",
                            padding: "4px 12px",
                            borderRadius: "20px",
                            fontSize: "12px",
                            fontWeight: "600",
                          }}
                        >
                          COMPLETED
                        </span>
                      </div>
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "20px",
                      }}
                    >
                      <div>
                        <h4 style={{ color: "#374151", marginBottom: "8px" }}>
                          Diagnosis
                        </h4>
                        <p
                          style={{
                            background: "#f9fafb",
                            padding: "10px",
                            borderRadius: "6px",
                          }}
                        >
                          {p.diagnosis}
                        </p>
                      </div>
                      <div>
                        <h4 style={{ color: "#374151", marginBottom: "8px" }}>
                          Required Tests
                        </h4>
                        <p
                          style={{
                            background: "#fff7ed",
                            color: "#9a3412",
                            padding: "10px",
                            borderRadius: "6px",
                            fontWeight: p.required_tests ? "600" : "normal",
                          }}
                        >
                          {p.required_tests || "None"}
                        </p>
                      </div>
                    </div>

                    <div style={{ marginTop: "20px" }}>
                      <h4 style={{ color: "#374151", marginBottom: "8px" }}>
                        Prescription
                      </h4>
                      <div
                        style={{
                          background: "#f0fdf4",
                          padding: "15px",
                          borderRadius: "8px",
                          border: "1px solid #bbf7d0",
                          color: "#166534",
                        }}
                      >
                        {p.structured_prescription ? (
                          <div style={{ overflowX: "auto" }}>
                            <table
                              style={{
                                width: "100%",
                                borderCollapse: "collapse",
                                marginTop: "10px",
                                fontSize: "14px",
                              }}
                            >
                              <thead>
                                <tr
                                  style={{
                                    background: "#ecfdf5",
                                    textAlign: "left",
                                    borderBottom: "2px solid #bbf7d0",
                                  }}
                                >
                                  <th
                                    style={{
                                      padding: "12px",
                                      color: "#166534",
                                    }}
                                  >
                                    Medicine Name
                                  </th>
                                  <th
                                    style={{
                                      padding: "12px",
                                      color: "#166534",
                                    }}
                                  >
                                    Morning
                                  </th>
                                  <th
                                    style={{
                                      padding: "12px",
                                      color: "#166534",
                                    }}
                                  >
                                    Afternoon
                                  </th>
                                  <th
                                    style={{
                                      padding: "12px",
                                      color: "#166534",
                                    }}
                                  >
                                    Night
                                  </th>
                                  <th
                                    style={{
                                      padding: "12px",
                                      color: "#166534",
                                    }}
                                  >
                                    Duration
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {JSON.parse(p.structured_prescription).map(
                                  (med, mIdx) => (
                                    <tr
                                      key={mIdx}
                                      style={{
                                        borderBottom: "1px solid #dcfce7",
                                      }}
                                    >
                                      <td
                                        style={{
                                          padding: "12px",
                                          fontWeight: "700",
                                        }}
                                      >
                                        {med.name}
                                      </td>
                                      <td style={{ padding: "12px" }}>
                                        {med.morning ? (
                                          <span
                                            style={{
                                              color: "#10b981",
                                              background: "#f0fdf4",
                                              padding: "2px 8px",
                                              borderRadius: "4px",
                                              border: "1px solid #bbf7d0",
                                            }}
                                          >
                                            {med.morning}
                                          </span>
                                        ) : (
                                          "-"
                                        )}
                                      </td>
                                      <td style={{ padding: "12px" }}>
                                        {med.afternoon ? (
                                          <span
                                            style={{
                                              color: "#10b981",
                                              background: "#f0fdf4",
                                              padding: "2px 8px",
                                              borderRadius: "4px",
                                              border: "1px solid #bbf7d0",
                                            }}
                                          >
                                            {med.afternoon}
                                          </span>
                                        ) : (
                                          "-"
                                        )}
                                      </td>
                                      <td style={{ padding: "12px" }}>
                                        {med.night ? (
                                          <span
                                            style={{
                                              color: "#10b981",
                                              background: "#f0fdf4",
                                              padding: "2px 8px",
                                              borderRadius: "4px",
                                              border: "1px solid #bbf7d0",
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
                                          padding: "12px",
                                          fontWeight: "600",
                                        }}
                                      >
                                        {med.duration} Days
                                      </td>
                                    </tr>
                                  ),
                                )}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <div style={{ whiteSpace: "pre-wrap" }}>
                            {p.prescription}
                          </div>
                        )}
                      </div>
                    </div>

                    {p.notes && (
                      <div
                        style={{
                          marginTop: "15px",
                          fontSize: "14px",
                          color: "#6b7280",
                        }}
                      >
                        <strong>Note:</strong> {p.notes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
};

export default MyPrescriptions;
