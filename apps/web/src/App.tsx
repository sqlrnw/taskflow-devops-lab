import React from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Project from "./pages/Project";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import { clearToken, getToken } from "./auth/auth";

export default function App() {
  const nav = useNavigate();
  const token = getToken();

  return (
    <div style={{ fontFamily: "system-ui", maxWidth: 1000, margin: "0 auto", padding: 16 }}>
      <header style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
        <Link to="/" style={{ fontWeight: 700, textDecoration: "none" }}>TaskFlow</Link>
        <nav style={{ display: "flex", gap: 10 }}>
          <Link to="/">Dashboard</Link>
          <Link to="/profile">Profile</Link>
        </nav>
        <div style={{ marginLeft: "auto" }}>
          {token ? (
            <button
              onClick={() => {
                clearToken();
                nav("/login");
              }}
            >
              Logout
            </button>
          ) : (
            <div style={{ display: "flex", gap: 8 }}>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </div>
          )}
        </div>
      </header>

      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/projects/:id" element={<Project />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

