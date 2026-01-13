import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api/client";
import { getToken } from "../auth/auth";

type Task = { id: string; title: string; description?: string; status: "todo" | "in_progress" | "done"; due_date?: string | null };

export default function Project() {
  const { id } = useParams();
  const token = getToken();
  const nav = useNavigate();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!token) nav("/login");
    reload();
  }, [id]);

  async function reload() {
    setErr("");
    try {
      const data = await api<{ items: Task[] }>(`/projects/${id}/tasks`, {}, token);
      setTasks(data.items);
    } catch (e: any) {
      setErr(e.message);
    }
  }

  const grouped = useMemo(() => {
    const g = { todo: [] as Task[], in_progress: [] as Task[], done: [] as Task[] };
    for (const t of tasks) g[t.status].push(t);
    return g;
  }, [tasks]);

  async function createTask() {
    setErr("");
    try {
      await api(`/projects/${id}/tasks`, {
        method: "POST",
        body: JSON.stringify({ title, due_date: due || undefined })
      }, token);
      setTitle("");
      setDue("");
      reload();
    } catch (e: any) {
      setErr(e.message);
    }
  }

  async function move(taskId: string, status: Task["status"]) {
    await api(`/projects/${id}/tasks/${taskId}`, {
      method: "PUT",
      body: JSON.stringify({ status })
    }, token);
    reload();
  }

  async function remove(taskId: string) {
    await api(`/projects/${id}/tasks/${taskId}`, { method: "DELETE" }, token);
    reload();
  }

  function col(title: string, items: Task[], status: Task["status"]) {
    return (
      <div style={{ flex: 1, border: "1px solid #eee", borderRadius: 12, padding: 12 }}>
        <h3>{title} ({items.length})</h3>
        <div style={{ display: "grid", gap: 10 }}>
          {items.map((t) => (
            <div key={t.id} style={{ border: "1px solid #ddd", borderRadius: 10, padding: 10 }}>
              <div style={{ fontWeight: 700 }}>{t.title}</div>
              <div style={{ opacity: 0.8 }}>{t.description || ""}</div>
              <div style={{ fontSize: 12, opacity: 0.8 }}>Due: {t.due_date || "—"}</div>
              <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                {status !== "todo" ? <button onClick={() => move(t.id, "todo")}>ToDo</button> : null}
                {status !== "in_progress" ? <button onClick={() => move(t.id, "in_progress")}>In Progress</button> : null}
                {status !== "done" ? <button onClick={() => move(t.id, "done")}>Done</button> : null}
                <button onClick={() => remove(t.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2>Project Board</h2>

      <section style={{ border: "1px solid #ddd", padding: 12, borderRadius: 10, marginBottom: 16 }}>
        <h3>Create Task</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input placeholder="Task title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
          <button onClick={createTask} disabled={!title.trim()}>Add</button>
          <button onClick={reload}>Refresh</button>
        </div>
        {err ? <div style={{ color: "crimson" }}>{err}</div> : null}
      </section>

      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        {col("ToDo", grouped.todo, "todo")}
        {col("In Progress", grouped.in_progress, "in_progress")}
        {col("Done", grouped.done, "done")}
      </div>
    </div>
  );
}

