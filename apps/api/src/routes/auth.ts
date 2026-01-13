import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../env.js";
import { query } from "../db.js";
import { auth } from "../middleware/auth.js";

export const authRoutes = Router();

const RegisterSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2),
  password: z.string().min(6)
});

authRoutes.post("/auth/register", async (req, res) => {
  const parsed = RegisterSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.flatten());

  const { email, name, password } = parsed.data;
  const password_hash = await bcrypt.hash(password, 10);

  try {
    const r = await query<{ id: string; email: string; name: string }>(
      `INSERT INTO users (email, name, password_hash)
       VALUES ($1,$2,$3)
       RETURNING id, email, name`,
      [email, name, password_hash]
    );

    await query(
      `INSERT INTO audit_log (user_id, action, entity, entity_id, meta)
       VALUES ($1,'REGISTER','user',$1,$2)`,
      [r.rows[0].id, JSON.stringify({ email })]
    );

    res.status(201).json(r.rows[0]);
  } catch (e: any) {
    if (String(e?.message ?? "").includes("users_email_key")) {
      return res.status(409).json({ error: "Email already exists" });
    }
    return res.status(500).json({ error: "Server error" });
  }
});

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

authRoutes.post("/auth/login", async (req, res) => {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error.flatten());

  const { email, password } = parsed.data;

  const u = await query<{ id: string; email: string; name: string; password_hash: string }>(
    `SELECT id, email, name, password_hash FROM users WHERE email=$1`,
    [email]
  );
  if (u.rowCount === 0) return res.status(401).json({ error: "Invalid credentials" });

  const ok = await bcrypt.compare(password, u.rows[0].password_hash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });

  const user = { id: u.rows[0].id, email: u.rows[0].email, name: u.rows[0].name };
  const token = jwt.sign(user, env.jwtSecret, { expiresIn: "2h" });

  await query(
    `INSERT INTO audit_log (user_id, action, entity, entity_id, meta)
     VALUES ($1,'LOGIN','user',$1,$2)`,
    [user.id, JSON.stringify({})]
  );

  res.json({ token, user });
});

authRoutes.get("/auth/me", auth, async (req, res) => {
  res.json({ user: req.user });
});

