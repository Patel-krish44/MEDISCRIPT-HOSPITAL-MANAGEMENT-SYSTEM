/**
 * Component: App
 * Description: Renders the App UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { Toaster } from "react-hot-toast";
import "./styles/print.css";

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PatientDashboard from "./pages/PatientDashboard";
import DoctorDashboard from "./pages/DoctorDashboard";
import ReceptionistDashboard from "./pages/ReceptionistDashboard";
import PharmacistDashboard from "./pages/PharmacistDashboard";
import PharmacistPrescriptions from "./pages/PharmacistPrescriptions";
import ManageAppointments from "./pages/ManageAppointments";
import BookAppointment from "./pages/BookAppointment";
import BookSlot from "./pages/BookSlot";
import MyAppointments from "./pages/MyAppointments";
import DoctorAppointments from "./pages/DoctorAppointments";
import Profile from "./pages/Profile";
import RescheduleAppointment from "./pages/RescheduleAppointment";
import DoctorWeekView from "./pages/DoctorWeekView";
import PatientSession from "./pages/PatientSession";
import MyPrescriptions from "./pages/MyPrescriptions";
import MyReports from "./pages/MyReports";
import RescheduleRequests from "./pages/RescheduleRequests";
import DoctorPatientHistory from "./pages/DoctorPatientHistory";
import IssueMedicines from "./pages/IssueMedicines";
import BillingHistory from "./pages/BillingHistory";
import MyBills from "./pages/MyBills";
import RegisterPatient from "./pages/RegisterPatient";
import PatientQueue from "./pages/PatientQueue";
import SearchPatients from "./pages/SearchPatients";
import ManageMedicines from "./pages/ManageMedicines";
import BillingAnalysisReport from "./pages/BillingAnalysisReport";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminOverview from "./pages/AdminOverview";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#363636",
            color: "#fff",
            borderRadius: "10px",
            padding: "16px",
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: "#10b981",
              secondary: "#fff",
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: "#ef4444",
              secondary: "#fff",
            },
          },
        }}
      />
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Dashboard Routes */}
          <Route
            path="/patient-dashboard"
            element={
              <ProtectedRoute allowedRoles={["Patient"]}>
                <PatientDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor-dashboard"
            element={
              <ProtectedRoute allowedRoles={["Doctor"]}>
                <DoctorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/receptionist-dashboard"
            element={
              <ProtectedRoute allowedRoles={["Receptionist"]}>
                <ReceptionistDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/pharmacist-dashboard"
            element={
              <ProtectedRoute allowedRoles={["Pharmacist"]}>
                <PharmacistDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-users"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <AdminUsers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-overview"
            element={
              <ProtectedRoute allowedRoles={["Admin"]}>
                <AdminOverview />
              </ProtectedRoute>
            }
          />
          <Route
            path="/pharmacist-prescriptions"
            element={
              <ProtectedRoute allowedRoles={["Pharmacist"]}>
                <PharmacistPrescriptions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/issue-medicines/:prescriptionId"
            element={
              <ProtectedRoute allowedRoles={["Pharmacist"]}>
                <IssueMedicines />
              </ProtectedRoute>
            }
          />
          <Route
            path="/billing-history"
            element={
              <ProtectedRoute allowedRoles={["Pharmacist", "Admin"]}>
                <BillingHistory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manage-medicines"
            element={
              <ProtectedRoute allowedRoles={["Pharmacist", "Admin"]}>
                <ManageMedicines />
              </ProtectedRoute>
            }
          />
          <Route
            path="/billing-analysis"
            element={
              <ProtectedRoute allowedRoles={["Pharmacist", "Admin"]}>
                <BillingAnalysisReport />
              </ProtectedRoute>
            }
          />

          {/* Patient Features */}
          <Route
            path="/book-appointment"
            element={
              <ProtectedRoute allowedRoles={["Patient"]}>
                <BookAppointment />
              </ProtectedRoute>
            }
          />
          <Route
            path="/book-slot"
            element={
              <ProtectedRoute allowedRoles={["Patient"]}>
                <BookSlot />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-appointments"
            element={
              <ProtectedRoute allowedRoles={["Patient"]}>
                <MyAppointments />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reschedule"
            element={
              <ProtectedRoute allowedRoles={["Patient"]}>
                <RescheduleAppointment />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-prescriptions"
            element={
              <ProtectedRoute allowedRoles={["Patient"]}>
                <MyPrescriptions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-reports"
            element={
              <ProtectedRoute allowedRoles={["Patient"]}>
                <MyReports />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reschedule-requests"
            element={
              <ProtectedRoute allowedRoles={["Patient"]}>
                <RescheduleRequests />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-bills"
            element={
              <ProtectedRoute allowedRoles={["Patient"]}>
                <MyBills />
              </ProtectedRoute>
            }
          />

          {/* Receptionist Features */}
          <Route
            path="/manage-appointments"
            element={
              <ProtectedRoute allowedRoles={["Receptionist", "Admin"]}>
                <ManageAppointments />
              </ProtectedRoute>
            }
          />
          <Route
            path="/register-patient"
            element={
              <ProtectedRoute allowedRoles={["Receptionist"]}>
                <RegisterPatient />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient-queue"
            element={
              <ProtectedRoute allowedRoles={["Receptionist"]}>
                <PatientQueue />
              </ProtectedRoute>
            }
          />
          <Route
            path="/search-patients"
            element={
              <ProtectedRoute allowedRoles={["Receptionist"]}>
                <SearchPatients />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reschedule-appointment"
            element={
              <ProtectedRoute
                allowedRoles={["Receptionist", "Patient", "Admin"]}
              >
                {/* Note: RescheduleAppointment is shared but we restrict usage via route paths.
                                /reschedule is Patient only.
                                /reschedule-appointment is Receptionist only.
                                But since it renders the same component, we need to be careful.
                                Actually, wait. RescheduleAppointment logic was just fixed to handle roles.
                                So we can allow both here if needed, or better:
                            */}
                <RescheduleAppointment />
              </ProtectedRoute>
            }
          />

          {/* Doctor Features */}
          <Route
            path="/doctor-appointments"
            element={
              <ProtectedRoute allowedRoles={["Doctor"]}>
                <DoctorAppointments />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor-week-view"
            element={
              <ProtectedRoute allowedRoles={["Doctor"]}>
                <DoctorWeekView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient-session"
            element={
              <ProtectedRoute allowedRoles={["Doctor"]}>
                <PatientSession />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor-patient-history"
            element={
              <ProtectedRoute allowedRoles={["Doctor"]}>
                <DoctorPatientHistory />
              </ProtectedRoute>
            }
          />

          {/* Common */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute
                allowedRoles={[
                  "Patient",
                  "Doctor",
                  "Receptionist",
                  "Pharmacist",
                  "Admin",
                ]}
              >
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* Catch-all: Redirect to Home or appropriate dashboard */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
