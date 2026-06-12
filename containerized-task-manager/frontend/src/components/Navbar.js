import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../App";

export default function Navbar({ user }) {
  const { setUser } = useAuth();
  const nav = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    nav("/login");
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">📋 Task Manager</div>
      <div className="navbar-user">
        <span>👤 {user?.name}</span>
        <button className="btn-secondary btn-sm" onClick={logout}>Sign out</button>
      </div>
    </nav>
  );
}
