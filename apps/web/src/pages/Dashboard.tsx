import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import { getToken } from "../auth/auth";

type Project = { id: string; name: string; description?: string };

export default function Dashboard() {
  const token = getToken();
  const nav = useNavigate();
  const [items, setItems] = useState<Project[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!token) nav("/login");
    (async () => {
      try {
        const data = await api<{ items: Project[] }>(`/projects`, {}, token);
        setItems(data.items);
      } catch (e: any) {
        setErr(e.message);
      }
    })();
  }, [token]);

  async function createProject() {
    setErr("");
    try {
      const r = await api<{ id: string }>(
        `/projects`,
        { method: "POST", body: JSON.stringify({ name, description }) },
        token
      );
      setName("");
      setDescription("");
      nav(`/projects/${r.id}`);
    } catch (e: any) {
      setErr(e.message);
    }
  }

  return (
    <div>
      <h2>Dashboard</h2>

      <section style={{ border: "1px solid #ddd", padding: 12, borderRadius: 10, marginBottom: 16 }}>
        <h3>Create Project</h3>
        <div style={{ display: "grid", gap: 8, maxWidth: 520 }}>
          <input placeholder="Project name" value={name} onChange={(e) => setName(e.target.value)} />
          <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
          <button onClick={createProject} disabled={!name.trim()}>Create</button>
        </div>
      </section>

      <section>
        <h3>Your Projects</h3>
        {items.length === 0 ? <p>No projects yet.</p> : null}
        <ul style={{ display: "grid", gap: 8, padding: 0, listStyle: "none" }}>
          {items.map((p) => (
            <li key={p.id} style={{ border: "1px solid #eee", padding: 12, borderRadius: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{p.name}</div>
                  <div style={{ opacity: 0.8 }}>{p.description || "—"}</div>
                </div>
                <Link to={`/projects/${p.id}`}>Open</Link>
              </div>
            </li>
          ))}
        </ul>
        {err ? <div style={{ color: "crimson" }}>{err}</div> : null}
      </section>
    </div>
  );
}

