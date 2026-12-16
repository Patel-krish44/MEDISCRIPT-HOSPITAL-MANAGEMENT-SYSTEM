/**
 * Component: AdminUsers
 * Description: Admin interface for creating, editing, filtering, and deleting users across all roles.
 */

import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import API from "../api";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import LoadingSkeleton from "../components/LoadingSkeleton";
import SearchBar from "../components/SearchBar";

const ROLES = ["All", "Doctor", "Patient", "Receptionist", "Pharmacist", "Admin"];

const ROLE_BADGE_STYLES = {
  Admin: { bg: "#fef3c7", color: "#92400e", border: "#fcd34d" },
  Doctor: { bg: "#ede9fe", color: "#5b21b6", border: "#c4b5fd" },
  Patient: { bg: "#dbeafe", color: "#1e40af", border: "#93c5fd" },
  Receptionist: { bg: "#fce7f3", color: "#9d174d", border: "#f9a8d4" },
  Pharmacist: { bg: "#d1fae5", color: "#065f46", border: "#6ee7b7" },
};

const EMPTY_FORM = {
  name: "",
  email: "",
  password: "",
  role: "Doctor",
  phone: "",
  specialization: "",
  qualification: "",
  consultation_fee: "",
};

const AdminUsers = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await API.get("/admin/users", {
        params: {
          role: roleFilter,
        },
      });
      if (res.data.success) {
        setUsers(res.data.users || []);
      } else {
        toast.error(res.data.message || "Failed to load users");
      }
    } catch (err) {
      console.error("Failed to fetch users:", err);
    } finally {
      setLoading(false);
    }
  }, [roleFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = users.filter((u) => {
    if (!searchTerm || !searchTerm.trim()) return true;
    const q = searchTerm.trim().toLowerCase();
    return (
      (u.name || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q) ||
      (u.phone || "").toLowerCase().includes(q) ||
      (u.role || "").toLowerCase().includes(q) ||
      (u.specialization || "").toLowerCase().includes(q) ||
      String(u.id).includes(q)
    );
  });

  const openAddModal = () => {
    setEditingUser(null);
    setFormData(EMPTY_FORM);
    setShowModal(true);
  };

  const openEditModal = (u) => {
    setEditingUser(u);
    setFormData({
      name: u.name || "",
      email: u.email || "",
      password: "",
      role: u.role || "Patient",
      phone: u.phone || "",
      specialization: u.specialization || "",
      qualification: u.qualification || "",
      consultation_fee:
        u.consultation_fee !== null && u.consultation_fee !== undefined
          ? String(u.consultation_fee)
          : "",
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) {
      toast.error("Name and email are required");
      return;
    }
    if (!editingUser && (!formData.password || formData.password.length < 6)) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        role: formData.role,
        phone: formData.phone.trim(),
        specialization: formData.specialization.trim(),
        qualification: formData.qualification.trim(),
        consultation_fee: formData.consultation_fee,
      };
      if (formData.password.trim()) {
        payload.password = formData.password.trim();
      }

      const res = editingUser
        ? await API.put(`/admin/users/${editingUser.id}`, payload)
        : await API.post("/admin/users", payload);

      if (res.data.success) {
        toast.success(res.data.message || "Saved successfully");
        setShowModal(false);
        fetchUsers();
      } else {
        toast.error(res.data.message || "Failed to save user");
      }
    } catch (err) {
      console.error("Save user error:", err);
      toast.error("Failed to save user");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (u) => {
    if (String(u.id) === String(currentUser?.id)) {
      toast.error("You cannot delete your own active Admin account");
      return;
    }
    if (
      !window.confirm(
        `Delete ${u.role} account "${u.name}" (${u.email})? This will also remove their related records.`,
      )
    ) {
      return;
    }

    const loadingToast = toast.loading("Deleting user...");
    try {
      const res = await API.delete(`/admin/users/${u.id}`);
      toast.dismiss(loadingToast);
      if (res.data.success) {
        toast.success("User deleted");
        fetchUsers();
      } else {
        toast.error(res.data.message || "Failed to delete user");
      }
    } catch (err) {
      toast.dismiss(loadingToast);
      toast.error("Failed to delete user");
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    fontSize: "14px",
    outline: "none",
  };

  return (
    <>
      <div
        className="header"
        style={{ background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <i className="fas fa-users-cog"></i>
          <span>User & Staff Management</span>
        </div>
        <div className="header-actions" style={{ display: "flex", gap: "12px" }}>
          <button
            onClick={openAddModal}
            style={{
              background: "rgba(255,255,255,0.22)",
              color: "white",
              border: "1px solid rgba(255,255,255,0.35)",
              padding: "9px 16px",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "14px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <i className="fas fa-user-plus"></i> Add User
          </button>
          <Link to="/admin-dashboard">
            <i className="fas fa-arrow-left"></i> Back
          </Link>
        </div>
      </div>

      <div className="container" style={{ maxWidth: "1250px" }}>
        {/* Role Filters + Search */}
        <div
          style={{
            background: "white",
            padding: "20px 24px",
            borderRadius: "16px",
            boxShadow: "0 4px 6px -1px rgba(0,0,0,0.08)",
            marginBottom: "24px",
            display: "flex",
            flexWrap: "wrap",
            gap: "16px",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {ROLES.map((r) => {
              const active = roleFilter === r;
              return (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "9999px",
                    border: active ? "none" : "1px solid #e5e7eb",
                    background: active
                      ? "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)"
                      : "#f9fafb",
                    color: active ? "white" : "#374151",
                    fontWeight: "600",
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  {r}
                </button>
              );
            })}
          </div>

          <div style={{ minWidth: "260px", flex: "1 1 260px", maxWidth: "360px" }}>
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search by name, email, or phone..."
            />
          </div>
        </div>

        {/* Users Table */}
        <div
          style={{
            background: "white",
            borderRadius: "16px",
            boxShadow: "0 4px 6px -1px rgba(0,0,0,0.08)",
            overflowX: "auto",
          }}
        >
          {loading ? (
            <div style={{ padding: "24px" }}>
              <LoadingSkeleton type="table" />
            </div>
          ) : filteredUsers.length === 0 ? (
            <div
              style={{
                padding: "48px",
                textAlign: "center",
                color: "#6b7280",
              }}
            >
              <i
                className="fas fa-users-slash"
                style={{ fontSize: "36px", marginBottom: "12px", opacity: 0.5 }}
              ></i>
              <p style={{ margin: 0, fontWeight: "600" }}>No users found</p>
              <p style={{ margin: "6px 0 0", fontSize: "13px" }}>
                Try adjusting your role filter or search query.
              </p>
            </div>
          ) : (
            <table className="appt-table" style={{ width: "100%" }}>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Phone</th>
                  <th>Details</th>
                  <th>User ID</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => {
                  const badge = ROLE_BADGE_STYLES[u.role] || {
                    bg: "#f3f4f6",
                    color: "#374151",
                    border: "#d1d5db",
                  };
                  const isSelf = String(u.id) === String(currentUser?.id);

                  return (
                    <tr key={u.id}>
                      <td>
                        <div style={{ fontWeight: "600", color: "#111827" }}>
                          {u.name}
                          {isSelf && (
                            <span
                              style={{
                                marginLeft: "8px",
                                fontSize: "11px",
                                background: "#fef3c7",
                                color: "#92400e",
                                padding: "2px 8px",
                                borderRadius: "9999px",
                              }}
                            >
                              You
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: "13px", color: "#6b7280" }}>
                          {u.email}
                        </div>
                      </td>
                      <td>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "4px 12px",
                            borderRadius: "9999px",
                            fontSize: "12px",
                            fontWeight: "600",
                            background: badge.bg,
                            color: badge.color,
                            border: `1px solid ${badge.border}`,
                          }}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td>{u.phone || "—"}</td>
                      <td style={{ fontSize: "13px", color: "#4b5563" }}>
                        {u.role === "Doctor" ? (
                          <span>
                            {u.specialization || "General"}
                            {u.consultation_fee
                              ? ` • ₹${u.consultation_fee}`
                              : ""}
                          </span>
                        ) : u.role === "Patient" && u.blood_group ? (
                          <span>Blood: {u.blood_group}</span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td style={{ fontSize: "13px", color: "#6b7280" }}>
                        #{u.id}
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <div
                          style={{
                            display: "inline-flex",
                            gap: "8px",
                            justifyContent: "flex-end",
                          }}
                        >
                          <button
                            onClick={() => openEditModal(u)}
                            style={{
                              padding: "6px 12px",
                              borderRadius: "8px",
                              border: "none",
                              background: "#eff6ff",
                              color: "#2563eb",
                              fontWeight: "600",
                              fontSize: "12px",
                              cursor: "pointer",
                            }}
                          >
                            <i className="fas fa-edit"></i> Edit
                          </button>
                          <button
                            onClick={() => handleDelete(u)}
                            disabled={isSelf}
                            style={{
                              padding: "6px 12px",
                              borderRadius: "8px",
                              border: "none",
                              background: isSelf ? "#f3f4f6" : "#fef2f2",
                              color: isSelf ? "#9ca3af" : "#dc2626",
                              fontWeight: "600",
                              fontSize: "12px",
                              cursor: isSelf ? "not-allowed" : "pointer",
                            }}
                          >
                            <i className="fas fa-trash"></i> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add/Edit User Modal */}
      {showModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "16px",
          }}
        >
          <div
            style={{
              background: "white",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "520px",
              padding: "28px",
              boxShadow: "0 20px 25px -5px rgba(0,0,0,0.2)",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px",
              }}
            >
              <h3 style={{ margin: 0, fontSize: "20px", color: "#111827" }}>
                {editingUser ? "Edit User Account" : "Create New User"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "20px",
                  cursor: "pointer",
                  color: "#6b7280",
                }}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSave} style={{ display: "grid", gap: "14px" }}>
              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "13px",
                    fontWeight: "600",
                    marginBottom: "6px",
                  }}
                >
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  style={inputStyle}
                  placeholder="Enter full name"
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "13px",
                    fontWeight: "600",
                    marginBottom: "6px",
                  }}
                >
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  style={inputStyle}
                  placeholder="name@mediscript.com"
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "12px",
                }}
              >
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "13px",
                      fontWeight: "600",
                      marginBottom: "6px",
                    }}
                  >
                    Role *
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) =>
                      setFormData({ ...formData, role: e.target.value })
                    }
                    style={inputStyle}
                  >
                    <option value="Patient">Patient</option>
                    <option value="Doctor">Doctor</option>
                    <option value="Receptionist">Receptionist</option>
                    <option value="Pharmacist">Pharmacist</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "13px",
                      fontWeight: "600",
                      marginBottom: "6px",
                    }}
                  >
                    Phone
                  </label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    style={inputStyle}
                    placeholder="Optional phone"
                  />
                </div>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "13px",
                    fontWeight: "600",
                    marginBottom: "6px",
                  }}
                >
                  {editingUser
                    ? "New Password (leave blank to keep current)"
                    : "Password * (min 6 characters)"}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  style={inputStyle}
                  placeholder={editingUser ? "••••••••" : "Enter password"}
                />
              </div>

              {formData.role === "Doctor" && (
                <div
                  style={{
                    background: "#f9fafb",
                    padding: "14px",
                    borderRadius: "10px",
                    border: "1px solid #e5e7eb",
                    display: "grid",
                    gap: "10px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "12px",
                      fontWeight: "700",
                      color: "#5b21b6",
                      textTransform: "uppercase",
                    }}
                  >
                    Doctor Details
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "10px",
                    }}
                  >
                    <input
                      type="text"
                      value={formData.specialization}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          specialization: e.target.value,
                        })
                      }
                      style={inputStyle}
                      placeholder="Specialization (e.g. Cardiology)"
                    />
                    <input
                      type="text"
                      value={formData.qualification}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          qualification: e.target.value,
                        })
                      }
                      style={inputStyle}
                      placeholder="Qualification (e.g. MBBS, MD)"
                    />
                  </div>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.consultation_fee}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        consultation_fee: e.target.value,
                      })
                    }
                    style={inputStyle}
                    placeholder="Consultation Fee (₹)"
                  />
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                  marginTop: "8px",
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    padding: "10px 18px",
                    borderRadius: "8px",
                    border: "1px solid #d1d5db",
                    background: "white",
                    color: "#374151",
                    fontWeight: "600",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    padding: "10px 20px",
                    borderRadius: "8px",
                    border: "none",
                    background:
                      "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
                    color: "white",
                    fontWeight: "600",
                    cursor: saving ? "not-allowed" : "pointer",
                  }}
                >
                  {saving
                    ? "Saving..."
                    : editingUser
                      ? "Save Changes"
                      : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminUsers;
