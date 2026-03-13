/**
 * Component: Navbar
 * Description: Renders the Navbar UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React from "react";
import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <i className="fas fa-hospital"></i> MediScript
      </Link>
      <div className="navbar-links">
        <Link to="/login">Login</Link>
        <Link to="/register">Register</Link>
      </div>
    </nav>
  );
};

export default Navbar;
