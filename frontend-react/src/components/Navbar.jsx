/**
 * Component: Navbar
 * Description: Renders the top glassmorphic navigation bar on public pages.
 */

import React from "react";
import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="navbar-brand-icon">
          <i className="fas fa-hospital"></i>
        </span>
        <span>MediScript</span>
      </Link>
      <div className="navbar-links">
        <Link to="/login">Sign In</Link>
        <Link to="/register" className="nav-cta">
          <i className="fas fa-user-plus" style={{ marginRight: "0.4rem" }}></i>
          Patient Sign Up
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
