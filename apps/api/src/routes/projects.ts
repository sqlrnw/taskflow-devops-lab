import { Router } from "express";
import { z } from "zod";
import { auth } from "../middleware/auth.js";
import { query } from "../db.js";

export const projectsRoutes = Router();
projectsRoutes.use(auth);

projectsRoutes.get("/projects", async (req, res) => {
  const r = await query(
    `SELECT id, name, description, created_at
     FROM projects
     WHERE owner_id=$1
     ORDER BY created_at DESC`,
    [req.user!.id]
  );
  res.json({ items: r.rows });
});

const CreateProject = z.object({
  name: z.string().min(2),
  description: z.string().optional()
});

projectsRoutes.post("/projects", async (req, res) => {
  const parsed = CreateProject.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.flatten());

  const { name, description } = parsed.data;
  const r = await query<{ id: string }>(
    `INSERT INTO projects (owner_id, name, description)
     VALUES ($1,$2,$3)
     RETURNING id`,
    [req.user!.id, name, description ?? null]
  );

  await query(
    `INSERT INTO audit_log (user_id, action, entity, entity_id, meta)
     VALUES ($1,'CREATE','project',$2,$3)`,
    [req.user!.id, r.rows[0].id, JSON.stringify({ name })]
  );

  res.status(201).json({ id: r.rows[0].id });
});

projectsRoutes.get("/projects/:id", async (req, res) => {
  const r = await query(
    `SELECT id, name, description, created_at
     FROM projects
     WHERE id=$1 AND owner_id=$2`,
    [req.params.id, req.user!.id]
  );
  if (r.rowCount === 0) return res.status(404).json({ error: "Not found" });
  res.json(r.rows[0]);
});

projectsRoutes.put("/projects/:id", async (req, res) => {
  const parsed = CreateProject.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.flatten());

  const { name, description } = parsed.data;

  const r = await query(
    `UPDATE projects
     SET name = COALESCE($1, name),
         description = COALESCE($2, description)
     WHERE id=$3 AND owner_id=$4`,
    [name ?? null, description ?? null, req.params.id, req.user!.id]
  );

  if (r.rowCount === 0) return res.status(404).json({ error: "Not found" });

  await query(
    `INSERT INTO audit_log (user_id, action, entity, entity_id, meta)
     VALUES ($1,'UPDATE','project',$2,$3)`,
    [req.user!.id, req.params.id, JSON.stringify({ name, description })]
  );

  res.json({ ok: true });
});

projectsRoutes.delete("/projects/:id", async (req, res) => {
  const r = await query(
    `DELETE FROM projects WHERE id=$1 AND owner_id=$2`,
    [req.params.id, req.user!.id]
  );
  if (r.rowCount === 0) return res.status(404).json({ error: "Not found" });

  await query(
    `INSERT INTO audit_log (user_id, action, entity, entity_id, meta)
     VALUES ($1,'DELETE','project',$2,$3)`,
    [req.user!.id, req.params.id, JSON.stringify({})]
  );

  res.json({ ok: true });
});

