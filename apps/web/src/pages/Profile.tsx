import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { getToken } from "../auth/auth";

export default function Profile() {
  const token = getToken();
  const nav = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!token) nav("/login");
    (async () => {
      try {
        const data = await api<{ user: any }>(`/auth/me`, {}, token);
        setUser(data.user);
      } catch (e: any) {
        setErr(e.message);
      }
    })();
  }, [token]);

  return (
    <div>
      <h2>Profile</h2>
      {err ? <div style={{ color: "crimson" }}>{err}</div> : null}
      {user ? (
        <pre style={{ background: "#f7f7f7", padding: 12, borderRadius: 10 }}>
{JSON.stringify(user, null, 2)}
        </pre>
      ) : <p>Loading...</p>}
    </div>
  );
}

