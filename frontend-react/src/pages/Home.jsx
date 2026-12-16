/**
 * Component: Home
 * Description: Renders the MediScript landing page with feature highlights and portal entry points.
 */

import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

const FEATURES = [
  {
    icon: "fa-calendar-check",
    title: "Smart Scheduling",
    desc: "Book doctor slots in real time, track queue check-ins, and manage reschedules effortlessly.",
  },
  {
    icon: "fa-file-prescription",
    title: "Digital Prescriptions",
    desc: "Doctors issue structured prescriptions and review lab reports in one unified session view.",
  },
  {
    icon: "fa-pills",
    title: "Pharmacy & Billing",
    desc: "Instant medicine dispensing, automated PDF bills, and revenue analytics.",
  },
  {
    icon: "fa-shield-halved",
    title: "Role-Based Portals",
    desc: "Dedicated workspaces for Patients, Doctors, Receptionists, Pharmacists, and Admins.",
  },
];

const Home = () => {
  return (
    <div className="landing-wrapper">
      <Navbar />
      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">
            <i className="fas fa-sparkles"></i>
            <span>Integrated Hospital Management Platform</span>
          </div>

          <h1>
            Modern Healthcare,
            <br />
            Streamlined in One Place
          </h1>

          <p>
            MediScript connects patients, doctors, receptionists, pharmacists,
            and administrators with real-time appointments, digital
            prescriptions, and seamless pharmacy billing.
          </p>

          <div className="hero-actions">
            <Link to="/login" className="btn btn-light">
              <i className="fas fa-sign-in-alt"></i>
              <span>Sign In to Portal</span>
            </Link>
            <Link to="/register" className="btn btn-outline-light">
              <i className="fas fa-user-plus"></i>
              <span>Register as Patient</span>
            </Link>
          </div>

          <div className="hero-features">
            {FEATURES.map((f) => (
              <div key={f.title} className="hero-feature-card">
                <div className="hero-feature-icon">
                  <i className={`fas ${f.icon}`}></i>
                </div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
