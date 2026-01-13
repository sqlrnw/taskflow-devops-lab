import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client";

export default function Register() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    try {
      await api(`/auth/register`, {
        method: "POST",
        body: JSON.stringify({ email, name, password })
      });
      nav("/login");
    } catch (e: any) {
      setErr(e.message);
    }
  }

  return (
    <div>
      <h2>Register</h2>
      <form onSubmit={submit} style={{ display: "grid", gap: 8, maxWidth: 420 }}>
        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="Password (min 6)" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit">Create account</button>
        {err ? <div style={{ color: "crimson" }}>{err}</div> : null}
      </form>
      <p>
        Have account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}

