/**
 * Component: AuthContext
 * Description: Renders the AuthContext UI and handles associated logic.
 * Note: Formatted automatically.
 */

import React, { createContext, useState, useContext, useEffect } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = localStorage.getItem("user_id");
    const role = localStorage.getItem("role");
    const name = localStorage.getItem("name");

    if (userId && role) {
      setUser({ id: userId, role, name });
    }
    setLoading(false);
  }, []);

  const login = (userData) => {
    localStorage.setItem("user_id", userData.id);
    localStorage.setItem("name", userData.name);
    localStorage.setItem("role", userData.role);
    setUser(userData);
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
