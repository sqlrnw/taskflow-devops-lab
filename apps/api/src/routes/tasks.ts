import { Router } from "express";
import { z } from "zod";
import { auth } from "../middleware/auth.js";
import { query } from "../db.js";

export const tasksRoutes = Router();
tasksRoutes.use(auth);

async function ensureProjectOwner(projectId: string, userId: string) {
  const r = await query(`SELECT 1 FROM projects WHERE id=$1 AND owner_id=$2`, [projectId, userId]);
  return (r.rowCount ?? 0) > 0;
}

tasksRoutes.get("/projects/:projectId/tasks", async (req, res) => {
  const ok = await ensureProjectOwner(req.params.projectId, req.user!.id);
  if (!ok) return res.status(404).json({ error: "Project not found" });

  const r = await query(
    `SELECT id, title, description, status, due_date, created_at, updated_at
     FROM tasks
     WHERE project_id=$1
     ORDER BY created_at DESC`,
    [req.params.projectId]
  );

  res.json({ items: r.rows });
});

const TaskSchema = z.object({
  title: z.string().min(2),
  description: z.string().optional(),
  status: z.enum(["todo", "in_progress", "done"]).optional(),
  due_date: z.string().optional() // YYYY-MM-DD
});

tasksRoutes.post("/projects/:projectId/tasks", async (req, res) => {
  const ok = await ensureProjectOwner(req.params.projectId, req.user!.id);
  if (!ok) return res.status(404).json({ error: "Project not found" });

  const parsed = TaskSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.flatten());

  const { title, description, status, due_date } = parsed.data;

  const r = await query<{ id: string }>(
    `INSERT INTO tasks (project_id, title, description, status, due_date)
     VALUES ($1,$2,$3,COALESCE($4::task_status,'todo'::task_status),$5)
     RETURNING id`,
    [req.params.projectId, title, description ?? null, status ?? null, due_date ?? null]
  );

  res.status(201).json({ id: r.rows[0].id });
});

tasksRoutes.put("/projects/:projectId/tasks/:taskId", async (req, res) => {
  const ok = await ensureProjectOwner(req.params.projectId, req.user!.id);
  if (!ok) return res.status(404).json({ error: "Project not found" });

  const parsed = TaskSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.flatten());

  const { title, description, status, due_date } = parsed.data;

  const r = await query(
    `UPDATE tasks
     SET title = COALESCE($1, title),
         description = COALESCE($2, description),
         status = COALESCE($3::task_status, status),
         due_date = COALESCE($4, due_date),
         updated_at = now()
     WHERE id=$5 AND project_id=$6`,
    [
      title ?? null,
      description ?? null,
      status ?? null,
      due_date ?? null,
      req.params.taskId,
      req.params.projectId
    ]
  );

  if (r.rowCount === 0) return res.status(404).json({ error: "Task not found" });
  res.json({ ok: true });
});

tasksRoutes.delete("/projects/:projectId/tasks/:taskId", async (req, res) => {
  const ok = await ensureProjectOwner(req.params.projectId, req.user!.id);
  if (!ok) return res.status(404).json({ error: "Project not found" });

  const r = await query(`DELETE FROM tasks WHERE id=$1 AND project_id=$2`, [
    req.params.taskId,
    req.params.projectId
  ]);

  if (r.rowCount === 0) return res.status(404).json({ error: "Task not found" });
  res.json({ ok: true });
});

