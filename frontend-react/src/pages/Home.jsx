/**
 * Component: Home
 * Description: Renders the Home UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

const Home = () => {
  return (
    <>
      <Navbar />
      <section className="hero">
        <h1>
          <i
            className="fas fa-hospital-user"
            style={{ marginRight: "1rem" }}
          ></i>
          Welcome to MediScript
        </h1>
        <p>
          Your complete hospital management solution. Book appointments, manage
          prescriptions, and streamline healthcare.
        </p>
        <Link to="/login" className="btn btn-primary">
          <i className="fas fa-rocket" style={{ marginRight: "0.5rem" }}></i>
          Get Started
        </Link>
      </section>
    </>
  );
};

export default Home;
