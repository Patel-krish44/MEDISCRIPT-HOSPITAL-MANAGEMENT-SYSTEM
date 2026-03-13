/**
 * Component: MyBills
 * Description: Renders the MyBills UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api";

const MyBills = () => {
  const { user } = useAuth();
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) fetchMyBills();
  }, [user]);

  const fetchMyBills = async () => {
    try {
      const res = await API.post("/getPatientBills", { patient_id: user.id });
      if (res.data.success) {
        setBills(res.data.bills);
      }
    } catch (err) {
      console.error("Failed to load bills", err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (isoStr) => {
    return new Date(isoStr).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  /* ---- Open a clean, self-contained invoice in a new window and print it ---- */
  const downloadInvoice = (bill) => {
    let items = [];
    try {
      items = JSON.parse(bill.items_json || "[]");
    } catch (e) {}

    const itemRows = items
      .map(
        (item) => `
            <tr>
                <td>${item.name || "—"}</td>
                <td style="text-align:center;">${item.duration || "—"} Days</td>
                <td style="text-align:center;">${item.requiredPackets || "—"} pkt</td>
                <td style="text-align:right;font-weight:700;">Rs.${parseFloat(item.total || 0).toFixed(2)}</td>
            </tr>`,
      )
      .join("");

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Invoice #${bill.id} - MediScript</title>
    <style>
        * { margin:0; padding:0; box-sizing:border-box; }
        body { font-family:Arial,sans-serif; font-size:13px; color:#111; background:white; padding:36px; }
        .inv-header { display:flex; justify-content:space-between; align-items:flex-start; padding-bottom:18px; border-bottom:3px solid #2563eb; margin-bottom:22px; }
        .inv-header h1 { font-size:22px; color:#2563eb; }
        .inv-header p { color:#555; font-size:12px; margin-top:3px; }
        .inv-id { text-align:right; }
        .inv-id .num { font-size:20px; font-weight:900; color:#111; }
        .inv-id .date { font-size:11px; color:#888; margin-top:4px; }
        .info-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:22px; }
        .info-box { background:#f8fafc; border:1px solid #e5e7eb; border-radius:8px; padding:14px; }
        .info-box .lbl { font-size:10px; font-weight:700; text-transform:uppercase; color:#888; letter-spacing:.5px; margin-bottom:5px; }
        .info-box .val { font-size:15px; font-weight:700; color:#111; }
        .info-box .sub { font-size:12px; color:#555; margin-top:3px; }
        table { width:100%; border-collapse:collapse; margin-bottom:18px; }
        thead tr { background:#2563eb; color:white; }
        thead th { padding:10px 12px; text-align:left; font-size:11px; text-transform:uppercase; font-weight:700; }
        tbody tr:nth-child(even) { background:#f8fafc; }
        tbody td { padding:10px 12px; border-bottom:1px solid #f0f0f0; }
        .total-box { background:#eff6ff; border:2px solid #2563eb; border-radius:8px; padding:16px; display:flex; justify-content:space-between; align-items:center; margin-bottom:18px; }
        .total-box .lbl { font-size:14px; font-weight:700; color:#1e40af; }
        .total-box .amt { font-size:28px; font-weight:900; color:#1e40af; }
        .pay-badge { display:inline-block; background:#dcfce7; color:#166534; padding:4px 14px; border-radius:20px; font-size:12px; font-weight:700; }
        .footer { margin-top:28px; text-align:center; font-size:11px; color:#aaa; border-top:1px solid #e5e7eb; padding-top:12px; }
        @media print {
            body { padding:10px; }
            @page { margin:1.5cm; }
        }
    </style>
</head>
<body>
    <div class="inv-header">
        <div>
            <h1>MediScript</h1>
            <p>Pharmacy Management System</p>
            <p>Official Medicine Invoice</p>
        </div>
        <div class="inv-id">
            <div style="font-size:11px;font-weight:700;color:#888;text-transform:uppercase;">Invoice</div>
            <div class="num">#${bill.id}</div>
            <div class="date">${formatDate(bill.created_at)}</div>
        </div>
    </div>

    <div class="info-grid">
        <div class="info-box">
            <div class="lbl">Billed To (Patient)</div>
            <div class="val">${user?.name || "Patient"}</div>
        </div>
        <div class="info-box">
            <div class="lbl">Issued By</div>
            <div class="val">${bill.pharmacist_name || "Pharmacist"}</div>
            <div class="sub">MediScript Pharmacy</div>
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th>Medicine Name</th>
                <th style="text-align:center;">Duration</th>
                <th style="text-align:center;">Packets</th>
                <th style="text-align:right;">Amount</th>
            </tr>
        </thead>
        <tbody>
            ${itemRows || '<tr><td colspan="4" style="text-align:center;padding:20px;color:#aaa;">No items</td></tr>'}
        </tbody>
    </table>

    <div class="total-box">
        <div class="lbl">Total Amount</div>
        <div class="amt">Rs.${parseFloat(bill.total_amount).toFixed(2)}</div>
    </div>

    <div>
        <strong>Payment Method:</strong>&nbsp;
        <span class="pay-badge">${bill.payment_method}</span>
    </div>

    <div class="footer">MediScript &bull; Invoice #${bill.id} &bull; Thank you for your payment</div>

    <script>window.onload = function(){ window.print(); };<\/script>
</body>
</html>`;

    const win = window.open("", "_blank");
    win.document.write(html);
    win.document.close();
  };

  return (
    <>
      <div className="header" style={{ background: "#2563eb" }}>
        <div>
          <i className="fas fa-file-invoice-dollar"></i> My Pharmacy Bills
        </div>
        <div className="header-actions">
          <Link to="/patient-dashboard">
            <i className="fas fa-arrow-left"></i> Back
          </Link>
        </div>
      </div>

      <div className="container" style={{ maxWidth: "900px" }}>
        {loading ? (
          <p style={{ textAlign: "center" }}>Loading your invoices...</p>
        ) : (
          <div style={{ display: "grid", gap: "20px" }}>
            {bills.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "60px",
                  background: "white",
                  borderRadius: "16px",
                }}
              >
                <i
                  className="fas fa-receipt"
                  style={{
                    fontSize: "48px",
                    color: "#e5e7eb",
                    marginBottom: "15px",
                  }}
                ></i>
                <p style={{ color: "#6b7280", fontSize: "18px" }}>
                  No bills found yet.
                </p>
              </div>
            ) : (
              bills.map((b) => (
                <div
                  key={b.id}
                  style={{
                    background: "white",
                    padding: "25px",
                    borderRadius: "16px",
                    boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                    border: "1px solid #f3f4f6",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: "20px",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: "12px",
                          fontWeight: "800",
                          color: "#3b82f6",
                          textTransform: "uppercase",
                        }}
                      >
                        Invoice #{b.id}
                      </div>
                      <div
                        style={{
                          fontSize: "14px",
                          color: "#6b7280",
                          marginTop: "4px",
                        }}
                      >
                        Date: {formatDate(b.created_at)}
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div
                        style={{
                          fontSize: "24px",
                          fontWeight: "900",
                          color: "#111827",
                        }}
                      >
                        ₹{b.total_amount}
                      </div>
                      <div
                        style={{
                          fontSize: "12px",
                          color: "#059669",
                          fontWeight: "bold",
                        }}
                      >
                        Payment: {b.payment_method}
                      </div>
                    </div>
                  </div>

                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      marginBottom: "15px",
                    }}
                  >
                    <thead>
                      <tr
                        style={{
                          textAlign: "left",
                          borderBottom: "1px solid #e5e7eb",
                        }}
                      >
                        <th
                          style={{
                            padding: "10px 0",
                            fontSize: "12px",
                            color: "#9ca3af",
                          }}
                        >
                          Medicine
                        </th>
                        <th
                          style={{
                            padding: "10px 0",
                            fontSize: "12px",
                            color: "#9ca3af",
                            textAlign: "center",
                          }}
                        >
                          Duration
                        </th>
                        <th
                          style={{
                            padding: "10px 0",
                            fontSize: "12px",
                            color: "#9ca3af",
                            textAlign: "right",
                          }}
                        >
                          Amount
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {JSON.parse(b.items_json).map((item, i) => (
                        <tr
                          key={i}
                          style={{ borderBottom: "1px solid #f9fafb" }}
                        >
                          <td
                            style={{
                              padding: "10px 0",
                              fontSize: "14px",
                              fontWeight: "600",
                            }}
                          >
                            {item.name}
                          </td>
                          <td
                            style={{
                              padding: "10px 0",
                              fontSize: "14px",
                              textAlign: "center",
                            }}
                          >
                            {item.duration} Days
                          </td>
                          <td
                            style={{
                              padding: "10px 0",
                              fontSize: "14px",
                              textAlign: "right",
                              fontWeight: "700",
                            }}
                          >
                            ₹{item.total}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div
                    style={{
                      background: "#f8fafc",
                      padding: "12px",
                      borderRadius: "8px",
                      fontSize: "13px",
                      color: "#64748b",
                    }}
                  >
                    <i className="fas fa-info-circle"></i> Issued by Pharmacist:{" "}
                    <strong>{b.pharmacist_name}</strong>
                  </div>

                  <button
                    onClick={() => downloadInvoice(b)}
                    style={{
                      marginTop: "15px",
                      background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
                      border: "none",
                      padding: "9px 18px",
                      borderRadius: "8px",
                      fontSize: "13px",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "7px",
                      color: "white",
                      fontWeight: "700",
                      boxShadow: "0 4px 8px rgba(37,99,235,0.3)",
                      transition: "transform 0.15s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.transform = "translateY(-1px)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.transform = "translateY(0)")
                    }
                  >
                    <i className="fas fa-file-pdf"></i> Download Invoice
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default MyBills;
