/**
 * Component: SearchPatients
 * Description: Renders the SearchPatients UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api";
import Avatar from "../components/Avatar";

const SearchPatients = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!query.trim()) {
      alert("Please enter a search term");
      return;
    }

    setLoading(true);
    setSearched(true);
    try {
      const res = await API.post("/searchPatients", { query });
      if (res.data.success) {
        setPatients(res.data.patients);
      }
    } catch (err) {
      console.error(err);
      alert("Error searching patients");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <>
      <div className="header">
        <div>
          <i className="fas fa-search"></i> Search Patients
        </div>
        <div className="header-actions">
          <Link to="/receptionist-dashboard">
            <i className="fas fa-arrow-left"></i> Back
          </Link>
        </div>
      </div>

      <div className="container" style={{ maxWidth: "1000px" }}>
        <div
          style={{
            background: "white",
            padding: "30px",
            borderRadius: "16px",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
            marginBottom: "30px",
          }}
        >
          <form
            onSubmit={handleSearch}
            style={{ display: "flex", gap: "15px", alignItems: "flex-end" }}
          >
            <div style={{ flex: 1 }}>
              <label
                style={{
                  display: "block",
                  marginBottom: "8px",
                  fontWeight: "600",
                  color: "#374151",
                }}
              >
                Search by Name, Email, or Phone
              </label>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter patient name, email, or phone number..."
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  border: "2px solid #e5e7eb",
                  borderRadius: "10px",
                  fontSize: "16px",
                }}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ height: "48px", minWidth: "140px" }}
            >
              {loading ? (
                "Searching..."
              ) : (
                <>
                  <i className="fas fa-search"></i> Search
                </>
              )}
            </button>
          </form>
        </div>

        {searched && (
          <>
            {loading ? (
              <p style={{ textAlign: "center", padding: "40px" }}>
                Searching...
              </p>
            ) : patients.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "60px",
                  background: "white",
                  borderRadius: "16px",
                  boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
                }}
              >
                <i
                  className="fas fa-user-slash"
                  style={{
                    fontSize: "64px",
                    color: "#e5e7eb",
                    marginBottom: "20px",
                  }}
                ></i>
                <h3 style={{ color: "#6b7280", marginBottom: "10px" }}>
                  No patients found
                </h3>
                <p style={{ color: "#9ca3af" }}>
                  Try searching with a different term
                </p>
              </div>
            ) : (
              <>
                <h3 style={{ marginBottom: "20px" }}>
                  Found {patients.length} patient
                  {patients.length !== 1 ? "s" : ""}
                </h3>

                <div style={{ display: "grid", gap: "20px" }}>
                  {patients.map((patient) => (
                    <div
                      key={patient.id}
                      style={{
                        background: "white",
                        padding: "25px",
                        borderRadius: "16px",
                        boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
                        border: "1px solid #f3f4f6",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "15px",
                            marginBottom: "15px",
                          }}
                        >
                          <Avatar
                            name={patient.name}
                            profileImage={patient.profile_image}
                            size={60}
                          />
                          <div>
                            <h3
                              style={{
                                margin: 0,
                                fontSize: "20px",
                                fontWeight: "600",
                              }}
                            >
                              {patient.name}
                            </h3>
                            <p
                              style={{
                                margin: "4px 0 0",
                                color: "#6b7280",
                                fontSize: "14px",
                              }}
                            >
                              Patient ID: {patient.id}
                            </p>
                          </div>
                        </div>

                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns:
                              "repeat(auto-fit, minmax(200px, 1fr))",
                            gap: "15px",
                          }}
                        >
                          <div>
                            <div
                              style={{
                                fontSize: "12px",
                                color: "#9ca3af",
                                marginBottom: "4px",
                              }}
                            >
                              Email
                            </div>
                            <div style={{ fontWeight: "500" }}>
                              {patient.email}
                            </div>
                          </div>
                          {patient.phone && (
                            <div>
                              <div
                                style={{
                                  fontSize: "12px",
                                  color: "#9ca3af",
                                  marginBottom: "4px",
                                }}
                              >
                                Phone
                              </div>
                              <div style={{ fontWeight: "500" }}>
                                {patient.phone}
                              </div>
                            </div>
                          )}
                          {patient.dob && (
                            <div>
                              <div
                                style={{
                                  fontSize: "12px",
                                  color: "#9ca3af",
                                  marginBottom: "4px",
                                }}
                              >
                                Date of Birth
                              </div>
                              <div style={{ fontWeight: "500" }}>
                                {formatDate(patient.dob)}
                              </div>
                            </div>
                          )}
                          {patient.blood_group && (
                            <div>
                              <div
                                style={{
                                  fontSize: "12px",
                                  color: "#9ca3af",
                                  marginBottom: "4px",
                                }}
                              >
                                Blood Group
                              </div>
                              <div
                                style={{ fontWeight: "500", color: "#dc2626" }}
                              >
                                {patient.blood_group}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div style={{ marginLeft: "20px" }}>
                        <Link
                          to="/manage-appointments"
                          className="btn btn-primary"
                          style={{ whiteSpace: "nowrap" }}
                        >
                          <i className="fas fa-calendar-plus"></i> View
                          Appointments
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </>
  );
};

export default SearchPatients;
