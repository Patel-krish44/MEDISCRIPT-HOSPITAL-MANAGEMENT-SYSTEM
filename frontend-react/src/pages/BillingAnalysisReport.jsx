/**
 * Component: BillingAnalysisReport
 * Description: Renders the BillingAnalysisReport UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React, { useState, useCallback } from "react";
import { Link } from "react-router-dom";
import API from "../api";

/* ---------------------------------------------------------------
   Helpers
--------------------------------------------------------------- */
const today = () => new Date().toISOString().split("T")[0];

const addDays = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
};

const formatDate = (isoDate) => {
  if (!isoDate) return "";
  const d = new Date(isoDate);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

/* ---------------------------------------------------------------
   Preset shortcuts
--------------------------------------------------------------- */
const PRESETS = [
  { label: "Last 1 Week", days: -7 },
  { label: "Last 2 Weeks", days: -14 },
  { label: "Last 1 Month", days: -30 },
  { label: "Last 2 Months", days: -60 },
  { label: "All Time", days: null },
];

/* ---------------------------------------------------------------
   Tiny visual bar component
--------------------------------------------------------------- */
const Bar = ({ pct, color }) => (
  <div
    style={{
      background: "#f3f4f6",
      borderRadius: 99,
      height: 10,
      overflow: "hidden",
      flex: 1,
    }}
  >
    <div
      style={{
        width: `${Math.min(pct, 100)}%`,
        height: "100%",
        background: color,
        borderRadius: 99,
        transition: "width 0.6s ease",
      }}
    />
  </div>
);

/* ---------------------------------------------------------------
   Main Component
--------------------------------------------------------------- */
const BillingAnalysisReport = () => {
  const [startDate, setStartDate] = useState(addDays(-30));
  const [endDate, setEndDate] = useState(today());
  const [activePreset, setActivePreset] = useState("Last 1 Month");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");

  /* ---- fetch ---- */
  const fetchReport = useCallback(async (sd, ed) => {
    setLoading(true);
    setError("");
    setReport(null);
    try {
      const body = {};
      if (sd) body.start_date = sd;
      if (ed) body.end_date = ed;

      const res = await API.post("/getBillingAnalysis", body);
      if (res.data.success) {
        setReport(res.data);
      } else {
        setError(res.data.message || "Failed to load report");
      }
    } catch (err) {
      setError("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  /* ---- preset click ---- */
  const applyPreset = (preset) => {
    setActivePreset(preset.label);
    if (preset.days === null) {
      // All Time
      setStartDate("");
      setEndDate("");
      fetchReport("", "");
    } else {
      const sd = addDays(preset.days);
      const ed = today();
      setStartDate(sd);
      setEndDate(ed);
      fetchReport(sd, ed);
    }
  };

  /* ---- manual generate ---- */
  const handleGenerate = () => {
    setActivePreset("");
    fetchReport(startDate, endDate);
  };

  /* ---- PDF download ---- */
  const downloadPDF = () => {
    if (!report) return;

    const periodLabel = activePreset
      ? activePreset
      : startDate && endDate
        ? `${formatDate(startDate)} to ${formatDate(endDate)}`
        : "All Time";

    const medRows = report.topMedicines
      .map(
        (m, i) => `
            <tr>
                <td style="text-align:center;font-weight:700;">${i + 1}</td>
                <td>${m.name}</td>
                <td style="text-align:center;">${m.timesDispensed}x</td>
                <td style="text-align:right;font-weight:700;color:#059669;">Rs.${m.totalRevenue.toLocaleString("en-IN")}</td>
            </tr>`,
      )
      .join("");

    const payRows = report.paymentBreakdown
      .map(
        (p) => `
            <tr>
                <td>${p.method}</td>
                <td style="text-align:center;">${p.count} bill${p.count !== 1 ? "s" : ""}</td>
                <td style="text-align:right;font-weight:700;">Rs.${p.revenue.toLocaleString("en-IN")}</td>
            </tr>`,
      )
      .join("");

    const dailyRows = report.dailyTrend
      .map(
        (d) => `
            <tr>
                <td>${formatDate(d.day)}</td>
                <td style="text-align:center;">${d.bill_count}</td>
                <td style="text-align:right;font-weight:700;">Rs.${d.daily_revenue.toLocaleString("en-IN")}</td>
            </tr>`,
      )
      .join("");

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Billing Analysis Report - MediScript</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: Arial, sans-serif; font-size: 13px; color: #111; background: white; padding: 30px; }
        .report-header { text-align: center; border-bottom: 3px solid #4f46e5; padding-bottom: 18px; margin-bottom: 24px; }
        .report-header h1 { font-size: 24px; color: #4f46e5; margin-bottom: 4px; }
        .report-header p { color: #555; font-size: 12px; }
        .badge { display: inline-block; background: #ede9fe; color: #5b21b6; padding: 4px 14px; border-radius: 20px; font-size: 12px; font-weight: 700; margin-top: 8px; }
        .summary-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 24px; }
        .summary-card { border: 1.5px solid #e5e7eb; border-radius: 8px; padding: 16px; background: #fafafa; }
        .summary-card .label { font-size: 10px; font-weight: 700; text-transform: uppercase; color: #888; letter-spacing: 0.5px; margin-bottom: 6px; }
        .summary-card .value { font-size: 26px; font-weight: 900; color: #111; }
        .section { margin-bottom: 24px; }
        .section-title { font-size: 14px; font-weight: 800; color: #4f46e5; border-left: 4px solid #4f46e5; padding-left: 10px; margin-bottom: 12px; }
        table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
        thead tr { background: #4f46e5; color: white; }
        thead th { padding: 10px 12px; text-align: left; font-weight: 700; font-size: 11px; text-transform: uppercase; }
        tbody tr:nth-child(even) { background: #f9fafb; }
        tbody td { padding: 10px 12px; border-bottom: 1px solid #f0f0f0; }
        .footer { margin-top: 30px; text-align: center; font-size: 11px; color: #aaa; border-top: 1px solid #e5e7eb; padding-top: 12px; }
        @media print {
            body { padding: 10px; }
            .summary-grid { grid-template-columns: repeat(3, 1fr); }
            @page { margin: 1.5cm; }
        }
    </style>
</head>
<body>
    <div class="report-header">
        <h1>Billing Analysis Report</h1>
        <p>MediScript Pharmacy Management System</p>
        <div class="badge">Period: ${periodLabel}</div>
        <p style="margin-top:8px;color:#888;">Generated on: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
    </div>

    <div class="summary-grid">
        <div class="summary-card">
            <div class="label">Total Revenue</div>
            <div class="value">Rs.${report.summary.totalRevenue.toLocaleString("en-IN")}</div>
        </div>
        <div class="summary-card">
            <div class="label">Total Bills</div>
            <div class="value">${report.summary.totalBills}</div>
        </div>
        <div class="summary-card">
            <div class="label">Avg Bill Value</div>
            <div class="value">Rs.${report.summary.avgBill.toLocaleString("en-IN")}</div>
        </div>
    </div>

    <div class="section">
        <div class="section-title">Top Medicines Dispensed</div>
        <table>
            <thead><tr><th>#</th><th>Medicine Name</th><th>Times Dispensed</th><th>Revenue Contributed</th></tr></thead>
            <tbody>${medRows || '<tr><td colspan="4" style="text-align:center;padding:20px;color:#aaa;">No data</td></tr>'}</tbody>
        </table>
    </div>

    <div class="section">
        <div class="section-title">Payment Method Breakdown</div>
        <table>
            <thead><tr><th>Payment Method</th><th>Number of Bills</th><th>Revenue</th></tr></thead>
            <tbody>${payRows || '<tr><td colspan="3" style="text-align:center;padding:20px;color:#aaa;">No data</td></tr>'}</tbody>
        </table>
    </div>

    <div class="section">
        <div class="section-title">Daily Revenue Trend</div>
        <table>
            <thead><tr><th>Date</th><th>Bills Count</th><th>Daily Revenue</th></tr></thead>
            <tbody>${dailyRows || '<tr><td colspan="3" style="text-align:center;padding:20px;color:#aaa;">No data</td></tr>'}</tbody>
        </table>
    </div>

    <div class="footer">MediScript &bull; Billing Analysis Report &bull; Confidential</div>

    <script>window.onload = function(){ window.print(); };<\/script>
</body>
</html>`;

    const win = window.open("", "_blank");
    win.document.write(html);
    win.document.close();
  };

  /* ---- payment method colors ---- */
  const METHOD_COLORS = [
    "#6366f1",
    "#10b981",
    "#f59e0b",
    "#ef4444",
    "#3b82f6",
    "#8b5cf6",
  ];

  /* ---- compute max revenue for bar scaling ---- */
  const maxMethodRevenue = report
    ? Math.max(...report.paymentBreakdown.map((p) => p.revenue), 1)
    : 1;

  /* ================================================================
       RENDER
    ================================================================ */
  return (
    <>
      {/* ---- Header ---- */}
      <div
        style={{
          background: "linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)",
          color: "white",
          padding: "18px 28px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 4px 12px rgba(99,102,241,0.4)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <i className="fas fa-chart-bar" style={{ fontSize: 22 }}></i>
          <span
            style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.5px" }}
          >
            Billing Analysis Report
          </span>
        </div>
        <Link
          to={
            localStorage.getItem("role") === "Admin"
              ? "/admin-dashboard"
              : "/pharmacist-dashboard"
          }
          style={{
            color: "white",
            textDecoration: "none",
            background: "rgba(255,255,255,0.18)",
            padding: "8px 18px",
            borderRadius: 10,
            fontSize: 14,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: 7,
            transition: "background 0.2s",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = "rgba(255,255,255,0.3)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = "rgba(255,255,255,0.18)")
          }
        >
          <i className="fas fa-arrow-left"></i> Back
        </Link>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "30px 20px" }}>
        {/* ---- Preset Buttons ---- */}
        <div
          style={{
            background: "white",
            borderRadius: 16,
            padding: "20px 24px",
            boxShadow: "0 4px 6px -1px rgba(0,0,0,0.07)",
            marginBottom: 20,
            border: "1px solid #f3f4f6",
          }}
        >
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: "#6b7280",
              textTransform: "uppercase",
              letterSpacing: 1,
              marginBottom: 14,
            }}
          >
            <i className="fas fa-clock" style={{ marginRight: 6 }}></i>
            Quick Date Range
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 10,
              marginBottom: 20,
            }}
          >
            {PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => applyPreset(p)}
                style={{
                  padding: "9px 18px",
                  borderRadius: 10,
                  border: "none",
                  cursor: "pointer",
                  fontWeight: 600,
                  fontSize: 13,
                  transition: "all 0.2s",
                  background:
                    activePreset === p.label
                      ? "linear-gradient(135deg, #4f46e5, #6366f1)"
                      : "#f3f4f6",
                  color: activePreset === p.label ? "white" : "#374151",
                  boxShadow:
                    activePreset === p.label
                      ? "0 4px 12px rgba(99,102,241,0.35)"
                      : "none",
                  transform:
                    activePreset === p.label ? "translateY(-1px)" : "none",
                }}
                onMouseEnter={(e) => {
                  if (activePreset !== p.label) {
                    e.currentTarget.style.background = "#e5e7eb";
                  }
                }}
                onMouseLeave={(e) => {
                  if (activePreset !== p.label) {
                    e.currentTarget.style.background = "#f3f4f6";
                  }
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-end",
              gap: 12,
            }}
          >
            <div style={{ flex: 1, minWidth: 160 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#6b7280",
                  marginBottom: 6,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                max={endDate || today()}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setActivePreset("");
                }}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 10,
                  border: "1.5px solid #e5e7eb",
                  fontSize: 14,
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>
            <div style={{ flex: 1, minWidth: 160 }}>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#6b7280",
                  marginBottom: 6,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                min={startDate}
                max={today()}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setActivePreset("");
                }}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 10,
                  border: "1.5px solid #e5e7eb",
                  fontSize: 14,
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>
            {/* Load Report button */}
            <button
              onClick={handleGenerate}
              disabled={loading}
              style={{
                padding: "11px 22px",
                borderRadius: 10,
                border: "none",
                cursor: loading ? "not-allowed" : "pointer",
                background: "linear-gradient(135deg, #10b981, #059669)",
                color: "white",
                fontWeight: 700,
                fontSize: 14,
                boxShadow: "0 4px 12px rgba(16,185,129,0.3)",
                transition: "opacity 0.2s",
                opacity: loading ? 0.7 : 1,
                display: "flex",
                alignItems: "center",
                gap: 8,
                whiteSpace: "nowrap",
              }}
            >
              <i className="fas fa-chart-line"></i>
              {loading ? "Loading..." : "Load Report"}
            </button>
            {/* Download PDF button — only visible once report is loaded */}
            {report && !loading && (
              <button
                onClick={downloadPDF}
                style={{
                  padding: "11px 22px",
                  borderRadius: 10,
                  border: "none",
                  cursor: "pointer",
                  background: "linear-gradient(135deg, #4f46e5, #6366f1)",
                  color: "white",
                  fontWeight: 700,
                  fontSize: 14,
                  boxShadow: "0 4px 12px rgba(99,102,241,0.35)",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  whiteSpace: "nowrap",
                  transition: "transform 0.15s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.transform = "translateY(-2px)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.transform = "translateY(0)")
                }
              >
                <i className="fas fa-file-pdf"></i>
                Download PDF
              </button>
            )}
          </div>
        </div>

        {/* ---- Error ---- */}
        {error && (
          <div
            style={{
              background: "#fef2f2",
              border: "1px solid #fecaca",
              color: "#dc2626",
              padding: "14px 18px",
              borderRadius: 12,
              marginBottom: 20,
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            <i
              className="fas fa-exclamation-triangle"
              style={{ marginRight: 8 }}
            ></i>
            {error}
          </div>
        )}

        {/* ---- Loading spinner ---- */}
        {loading && (
          <div
            style={{
              textAlign: "center",
              padding: "60px 20px",
              color: "#6b7280",
            }}
          >
            <i
              className="fas fa-spinner fa-spin"
              style={{ fontSize: 36, marginBottom: 14, color: "#6366f1" }}
            ></i>
            <div style={{ fontSize: 16, fontWeight: 600 }}>
              Generating report...
            </div>
          </div>
        )}

        {/* ---- No data yet ---- */}
        {!loading && !report && !error && (
          <div
            style={{
              textAlign: "center",
              padding: "70px 20px",
              background: "white",
              borderRadius: 16,
              boxShadow: "0 4px 6px -1px rgba(0,0,0,0.07)",
              border: "1px solid #f3f4f6",
              color: "#9ca3af",
            }}
          >
            <i
              className="fas fa-chart-bar"
              style={{ fontSize: 48, marginBottom: 16, opacity: 0.3 }}
            ></i>
            <div style={{ fontSize: 18, fontWeight: 600, color: "#6b7280" }}>
              Select a date range and click Generate Report
            </div>
            <div style={{ marginTop: 8, fontSize: 14 }}>
              Or use a quick preset above to instantly load analytics
            </div>
          </div>
        )}

        {/* ================================================================
                    REPORT CONTENT
                ================================================================ */}
        {!loading && report && (
          <>
            {/* ---- Period label ---- */}
            <div
              style={{
                marginBottom: 20,
                color: "#6b7280",
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              <i
                className="fas fa-calendar-alt"
                style={{ marginRight: 7, color: "#6366f1" }}
              ></i>
              {activePreset
                ? activePreset
                : startDate && endDate
                  ? `${formatDate(startDate)} — ${formatDate(endDate)}`
                  : "All Time"}
            </div>

            {/* ---- Summary Cards ---- */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 18,
                marginBottom: 24,
              }}
            >
              {/* Card: Total Revenue */}
              <div
                style={{
                  background:
                    "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                  color: "white",
                  padding: "24px 22px",
                  borderRadius: 16,
                  boxShadow: "0 10px 15px -3px rgba(16,185,129,0.3)",
                }}
              >
                <div
                  style={{
                    fontSize: 12,
                    opacity: 0.85,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: 0.8,
                    marginBottom: 10,
                  }}
                >
                  Total Revenue
                </div>
                <div style={{ fontSize: 34, fontWeight: 900 }}>
                  ₹{report.summary.totalRevenue.toLocaleString("en-IN")}
                </div>
                <div style={{ fontSize: 12, opacity: 0.75, marginTop: 6 }}>
                  Across all bills in period
                </div>
              </div>

              {/* Card: Total Bills */}
              <div
                style={{
                  background:
                    "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)",
                  color: "white",
                  padding: "24px 22px",
                  borderRadius: 16,
                  boxShadow: "0 10px 15px -3px rgba(59,130,246,0.3)",
                }}
              >
                <div
                  style={{
                    fontSize: 12,
                    opacity: 0.85,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: 0.8,
                    marginBottom: 10,
                  }}
                >
                  Total Bills
                </div>
                <div style={{ fontSize: 34, fontWeight: 900 }}>
                  {report.summary.totalBills}
                </div>
                <div style={{ fontSize: 12, opacity: 0.75, marginTop: 6 }}>
                  Transactions processed
                </div>
              </div>

              {/* Card: Avg Bill */}
              <div
                style={{
                  background:
                    "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                  color: "white",
                  padding: "24px 22px",
                  borderRadius: 16,
                  boxShadow: "0 10px 15px -3px rgba(245,158,11,0.3)",
                }}
              >
                <div
                  style={{
                    fontSize: 12,
                    opacity: 0.85,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: 0.8,
                    marginBottom: 10,
                  }}
                >
                  Avg Bill Value
                </div>
                <div style={{ fontSize: 34, fontWeight: 900 }}>
                  ₹{report.summary.avgBill.toLocaleString("en-IN")}
                </div>
                <div style={{ fontSize: 12, opacity: 0.75, marginTop: 6 }}>
                  Per transaction
                </div>
              </div>

              {/* Card: Top Medicine */}
              <div
                style={{
                  background:
                    "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
                  color: "white",
                  padding: "24px 22px",
                  borderRadius: 16,
                  boxShadow: "0 10px 15px -3px rgba(139,92,246,0.3)",
                }}
              >
                <div
                  style={{
                    fontSize: 12,
                    opacity: 0.85,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: 0.8,
                    marginBottom: 10,
                  }}
                >
                  Top Medicine
                </div>
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 800,
                    wordBreak: "break-word",
                  }}
                >
                  {report.topMedicines.length > 0
                    ? report.topMedicines[0].name
                    : "—"}
                </div>
                <div style={{ fontSize: 12, opacity: 0.75, marginTop: 6 }}>
                  {report.topMedicines.length > 0
                    ? `Dispensed ${report.topMedicines[0].timesDispensed} time(s)`
                    : "No medicine data"}
                </div>
              </div>
            </div>

            {/* ---- Two-col: Top Medicines + Payment Breakdown ---- */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))",
                gap: 20,
                marginBottom: 24,
              }}
            >
              {/* Top Medicines Table */}
              <div
                style={{
                  background: "white",
                  borderRadius: 16,
                  boxShadow: "0 4px 6px -1px rgba(0,0,0,0.07)",
                  border: "1px solid #f3f4f6",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    padding: "18px 22px",
                    borderBottom: "1px solid #f3f4f6",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <i
                    className="fas fa-pills"
                    style={{ color: "#8b5cf6", fontSize: 18 }}
                  ></i>
                  <span
                    style={{ fontWeight: 700, fontSize: 16, color: "#111827" }}
                  >
                    Top Medicines Dispensed
                  </span>
                </div>

                {report.topMedicines.length === 0 ? (
                  <div
                    style={{
                      padding: "30px",
                      textAlign: "center",
                      color: "#9ca3af",
                      fontSize: 14,
                    }}
                  >
                    No medicine data available for this period.
                  </div>
                ) : (
                  <div style={{ overflowX: "auto" }}>
                    <table
                      style={{ width: "100%", borderCollapse: "collapse" }}
                    >
                      <thead>
                        <tr style={{ background: "#f9fafb" }}>
                          <th
                            style={{
                              padding: "10px 14px",
                              textAlign: "left",
                              fontSize: 11,
                              fontWeight: 700,
                              color: "#6b7280",
                              textTransform: "uppercase",
                              letterSpacing: 0.5,
                            }}
                          >
                            #
                          </th>
                          <th
                            style={{
                              padding: "10px 14px",
                              textAlign: "left",
                              fontSize: 11,
                              fontWeight: 700,
                              color: "#6b7280",
                              textTransform: "uppercase",
                              letterSpacing: 0.5,
                            }}
                          >
                            Medicine
                          </th>
                          <th
                            style={{
                              padding: "10px 14px",
                              textAlign: "right",
                              fontSize: 11,
                              fontWeight: 700,
                              color: "#6b7280",
                              textTransform: "uppercase",
                              letterSpacing: 0.5,
                            }}
                          >
                            Dispensed
                          </th>
                          <th
                            style={{
                              padding: "10px 14px",
                              textAlign: "right",
                              fontSize: 11,
                              fontWeight: 700,
                              color: "#6b7280",
                              textTransform: "uppercase",
                              letterSpacing: 0.5,
                            }}
                          >
                            Revenue
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {report.topMedicines.map((med, i) => (
                          <tr
                            key={i}
                            style={{
                              borderTop: "1px solid #f3f4f6",
                              transition: "background 0.15s",
                            }}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.background = "#f9fafb")
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.background = "transparent")
                            }
                          >
                            <td style={{ padding: "12px 14px" }}>
                              <span
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  width: 26,
                                  height: 26,
                                  borderRadius: "50%",
                                  background:
                                    i === 0
                                      ? "#fef3c7"
                                      : i === 1
                                        ? "#f3f4f6"
                                        : i === 2
                                          ? "#fde8e8"
                                          : "#f3f4f6",
                                  color:
                                    i === 0
                                      ? "#d97706"
                                      : i === 1
                                        ? "#6b7280"
                                        : i === 2
                                          ? "#dc2626"
                                          : "#9ca3af",
                                  fontSize: 11,
                                  fontWeight: 800,
                                }}
                              >
                                {i + 1}
                              </span>
                            </td>
                            <td
                              style={{
                                padding: "12px 14px",
                                fontWeight: 600,
                                fontSize: 14,
                                color: "#111827",
                              }}
                            >
                              {med.name}
                            </td>
                            <td
                              style={{
                                padding: "12px 14px",
                                textAlign: "right",
                              }}
                            >
                              <span
                                style={{
                                  background: "#ede9fe",
                                  color: "#7c3aed",
                                  padding: "3px 10px",
                                  borderRadius: 20,
                                  fontSize: 12,
                                  fontWeight: 700,
                                }}
                              >
                                ×{med.timesDispensed}
                              </span>
                            </td>
                            <td
                              style={{
                                padding: "12px 14px",
                                textAlign: "right",
                                fontWeight: 700,
                                color: "#059669",
                                fontSize: 14,
                              }}
                            >
                              ₹{med.totalRevenue.toLocaleString("en-IN")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Payment Method Breakdown */}
              <div
                style={{
                  background: "white",
                  borderRadius: 16,
                  boxShadow: "0 4px 6px -1px rgba(0,0,0,0.07)",
                  border: "1px solid #f3f4f6",
                }}
              >
                <div
                  style={{
                    padding: "18px 22px",
                    borderBottom: "1px solid #f3f4f6",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <i
                    className="fas fa-credit-card"
                    style={{ color: "#3b82f6", fontSize: 18 }}
                  ></i>
                  <span
                    style={{ fontWeight: 700, fontSize: 16, color: "#111827" }}
                  >
                    Payment Method Breakdown
                  </span>
                </div>

                {report.paymentBreakdown.length === 0 ? (
                  <div
                    style={{
                      padding: "30px",
                      textAlign: "center",
                      color: "#9ca3af",
                      fontSize: 14,
                    }}
                  >
                    No payment data available for this period.
                  </div>
                ) : (
                  <div
                    style={{
                      padding: "20px 22px",
                      display: "flex",
                      flexDirection: "column",
                      gap: 18,
                    }}
                  >
                    {report.paymentBreakdown.map((p, i) => {
                      const pct = (p.revenue / maxMethodRevenue) * 100;
                      const color = METHOD_COLORS[i % METHOD_COLORS.length];
                      return (
                        <div key={i}>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              marginBottom: 7,
                              alignItems: "center",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                              }}
                            >
                              <span
                                style={{
                                  width: 10,
                                  height: 10,
                                  borderRadius: "50%",
                                  background: color,
                                  display: "inline-block",
                                }}
                              ></span>
                              <span
                                style={{
                                  fontWeight: 600,
                                  fontSize: 14,
                                  color: "#374151",
                                }}
                              >
                                {p.method}
                              </span>
                            </div>
                            <div style={{ textAlign: "right" }}>
                              <span
                                style={{
                                  fontWeight: 800,
                                  fontSize: 15,
                                  color: "#059669",
                                }}
                              >
                                ₹{p.revenue.toLocaleString("en-IN")}
                              </span>
                              <span
                                style={{
                                  fontSize: 12,
                                  color: "#9ca3af",
                                  marginLeft: 8,
                                }}
                              >
                                {p.count} bill{p.count !== 1 ? "s" : ""}
                              </span>
                            </div>
                          </div>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 10,
                            }}
                          >
                            <Bar pct={pct} color={color} />
                            <span
                              style={{
                                fontSize: 12,
                                fontWeight: 700,
                                color: "#6b7280",
                                width: 38,
                                textAlign: "right",
                              }}
                            >
                              {pct.toFixed(0)}%
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* ---- Daily Revenue Trend ---- */}
            <div
              style={{
                background: "white",
                borderRadius: 16,
                boxShadow: "0 4px 6px -1px rgba(0,0,0,0.07)",
                border: "1px solid #f3f4f6",
                overflow: "hidden",
                marginBottom: 30,
              }}
            >
              <div
                style={{
                  padding: "18px 22px",
                  borderBottom: "1px solid #f3f4f6",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <i
                  className="fas fa-calendar-check"
                  style={{ color: "#10b981", fontSize: 18 }}
                ></i>
                <span
                  style={{ fontWeight: 700, fontSize: 16, color: "#111827" }}
                >
                  Daily Revenue Trend
                </span>
                <span
                  style={{
                    marginLeft: "auto",
                    fontSize: 12,
                    color: "#9ca3af",
                    fontWeight: 600,
                  }}
                >
                  {report.dailyTrend.length} day
                  {report.dailyTrend.length !== 1 ? "s" : ""} with transactions
                </span>
              </div>

              {report.dailyTrend.length === 0 ? (
                <div
                  style={{
                    padding: "30px",
                    textAlign: "center",
                    color: "#9ca3af",
                    fontSize: 14,
                  }}
                >
                  No transaction data for this period.
                </div>
              ) : (
                <>
                  {/* Mini trend bars */}
                  {(() => {
                    const maxRev = Math.max(
                      ...report.dailyTrend.map((d) => d.daily_revenue),
                      1,
                    );
                    return (
                      <div
                        style={{
                          padding: "20px 22px 0",
                          display: "flex",
                          alignItems: "flex-end",
                          gap: 6,
                          overflowX: "auto",
                        }}
                      >
                        {report.dailyTrend.map((d, i) => {
                          const h = Math.max(
                            (d.daily_revenue / maxRev) * 90,
                            6,
                          );
                          return (
                            <div
                              key={i}
                              title={`${formatDate(d.day)}: ₹${d.daily_revenue}`}
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                flex: 1,
                                minWidth: 18,
                                cursor: "default",
                              }}
                            >
                              <div
                                style={{
                                  width: "100%",
                                  maxWidth: 32,
                                  height: h,
                                  background:
                                    "linear-gradient(180deg, #6366f1, #4f46e5)",
                                  borderRadius: "4px 4px 0 0",
                                  transition: "opacity 0.2s",
                                }}
                                onMouseEnter={(e) =>
                                  (e.currentTarget.style.opacity = "0.7")
                                }
                                onMouseLeave={(e) =>
                                  (e.currentTarget.style.opacity = "1")
                                }
                              />
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}

                  {/* Table */}
                  <div style={{ overflowX: "auto", marginTop: 4 }}>
                    <table
                      style={{ width: "100%", borderCollapse: "collapse" }}
                    >
                      <thead>
                        <tr style={{ background: "#f9fafb" }}>
                          <th
                            style={{
                              padding: "10px 22px",
                              textAlign: "left",
                              fontSize: 11,
                              fontWeight: 700,
                              color: "#6b7280",
                              textTransform: "uppercase",
                              letterSpacing: 0.5,
                            }}
                          >
                            Date
                          </th>
                          <th
                            style={{
                              padding: "10px 22px",
                              textAlign: "center",
                              fontSize: 11,
                              fontWeight: 700,
                              color: "#6b7280",
                              textTransform: "uppercase",
                              letterSpacing: 0.5,
                            }}
                          >
                            Bills
                          </th>
                          <th
                            style={{
                              padding: "10px 22px",
                              textAlign: "right",
                              fontSize: 11,
                              fontWeight: 700,
                              color: "#6b7280",
                              textTransform: "uppercase",
                              letterSpacing: 0.5,
                            }}
                          >
                            Revenue
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {report.dailyTrend.map((d, i) => (
                          <tr
                            key={i}
                            style={{ borderTop: "1px solid #f3f4f6" }}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.background = "#f9fafb")
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.background = "transparent")
                            }
                          >
                            <td
                              style={{
                                padding: "12px 22px",
                                fontWeight: 600,
                                fontSize: 14,
                                color: "#374151",
                              }}
                            >
                              {formatDate(d.day)}
                            </td>
                            <td
                              style={{
                                padding: "12px 22px",
                                textAlign: "center",
                              }}
                            >
                              <span
                                style={{
                                  background: "#dbeafe",
                                  color: "#1d4ed8",
                                  padding: "3px 10px",
                                  borderRadius: 20,
                                  fontWeight: 700,
                                  fontSize: 12,
                                }}
                              >
                                {d.bill_count}
                              </span>
                            </td>
                            <td
                              style={{
                                padding: "12px 22px",
                                textAlign: "right",
                                fontWeight: 800,
                                fontSize: 15,
                                color: "#059669",
                              }}
                            >
                              ₹{d.daily_revenue.toLocaleString("en-IN")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default BillingAnalysisReport;
