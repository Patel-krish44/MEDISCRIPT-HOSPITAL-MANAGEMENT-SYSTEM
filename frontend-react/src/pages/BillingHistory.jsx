/**
 * Component: BillingHistory
 * Description: Renders the BillingHistory UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api";

const BillingHistory = () => {
  const [bills, setBills] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      const res = await API.get("/getAllBills");
      if (res.data.success) {
        setBills(res.data.bills);
      }
    } catch (err) {
      console.error("Failed to load bills", err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = bills.filter(
    (b) =>
      b.patient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.patient_email?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  // Calculate total revenue from all bills
  const totalRevenue = bills.reduce(
    (sum, bill) => sum + parseFloat(bill.total_amount || 0),
    0,
  );

  const formatDate = (isoStr) => {
    if (!isoStr) return "";
    // For timestamps with time component, use Date directly
    // This is for display purposes with time, so timezone is acceptable
    return new Date(isoStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <>
      <div className="header" style={{ background: "#059669" }}>
        <div>
          <i className="fas fa-history"></i> Billing History
        </div>
        <div className="header-actions">
          <Link
            to={
              localStorage.getItem("role") === "Admin"
                ? "/admin-dashboard"
                : "/pharmacist-dashboard"
            }
          >
            <i className="fas fa-arrow-left"></i> Back
          </Link>
        </div>
      </div>

      <div className="container" style={{ maxWidth: "1200px" }}>
        {/* Total Revenue Card */}
        <div
          style={{
            background: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
            color: "white",
            padding: "28px",
            borderRadius: "16px",
            boxShadow: "0 10px 15px -3px rgba(16, 185, 129, 0.3)",
            marginBottom: "30px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            transition: "all 0.3s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow =
              "0 20px 25px -5px rgba(16, 185, 129, 0.4)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow =
              "0 10px 15px -3px rgba(16, 185, 129, 0.3)";
          }}
        >
          <div>
            <div
              style={{
                fontSize: "14px",
                opacity: 0.9,
                fontWeight: "600",
                marginBottom: "8px",
              }}
            >
              <i className="fas fa-chart-line"></i> Total Revenue (All Time)
            </div>
            <div
              style={{
                fontSize: "48px",
                fontWeight: "bold",
                letterSpacing: "-1px",
              }}
            >
              ₹{totalRevenue.toFixed(2)}
            </div>
            <div style={{ fontSize: "13px", opacity: 0.8, marginTop: "8px" }}>
              From {bills.length}{" "}
              {bills.length === 1 ? "transaction" : "transactions"}
            </div>
          </div>
          <div style={{ fontSize: "80px", opacity: 0.2 }}>
            <i className="fas fa-rupee-sign"></i>
          </div>
        </div>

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
          <p style={{ textAlign: "center" }}>Loading bills...</p>
        ) : (
          <div style={{ display: "grid", gap: "20px" }}>
            {filtered.length === 0 ? (
              <p
                style={{
                  textAlign: "center",
                  color: "#6b7280",
                  padding: "40px",
                }}
              >
                No billing records found.
              </p>
            ) : (
              filtered.map((b) => (
                <div
                  key={b.id}
                  style={{
                    background: "white",
                    padding: "20px",
                    borderRadius: "16px",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    border: "1px solid #f3f4f6",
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
                      <span style={{ fontSize: "13px", color: "#6b7280" }}>
                        Bill ID: #{b.id}
                      </span>
                      <h3 style={{ margin: "5px 0", color: "#111827" }}>
                        {b.patient_name}
                      </h3>
                      <div style={{ fontSize: "12px", color: "#9ca3af" }}>
                        {formatDate(b.created_at)}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div
                        style={{
                          fontSize: "20px",
                          fontWeight: "900",
                          color: "#059669",
                          background: "#ecfdf5",
                          padding: "5px 15px",
                          borderRadius: "8px",
                        }}
                      >
                        ₹{b.total_amount}
                      </div>
                      <div
                        style={{
                          fontSize: "12px",
                          color: "#6b7280",
                          marginTop: "5px",
                        }}
                      >
                        Paid via {b.payment_method}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      borderTop: "1px dashed #e5e7eb",
                      paddingTop: "10px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "12px",
                        fontWeight: "700",
                        color: "#9ca3af",
                        textTransform: "uppercase",
                        marginBottom: "5px",
                      }}
                    >
                      Medicine Details
                    </div>
                    <div
                      style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}
                    >
                      {JSON.parse(b.items_json).map((item, i) => (
                        <span
                          key={i}
                          style={{
                            background: "#f3f4f6",
                            color: "#374151",
                            padding: "4px 10px",
                            borderRadius: "6px",
                            fontSize: "12px",
                            border: "1px solid #e5e7eb",
                          }}
                        >
                          {item.name} ({item.duration}d)
                        </span>
                      ))}
                    </div>
                  </div>

                  <div
                    style={{
                      marginTop: "15px",
                      fontSize: "12px",
                      color: "#6b7280",
                      fontStyle: "italic",
                    }}
                  >
                    Issued by: {b.pharmacist_name || "System"}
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

export default BillingHistory;
