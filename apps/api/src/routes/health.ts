import { Router } from "express";
import { query } from "../db.js";

export const health = Router();

health.get("/health", async (req, res) => {
  await query("SELECT 1");

  res.json({
    ok: true,

  
    ip: req.ip,

   
    forwardedFor: req.headers["x-forwarded-for"],

  
    realIp: req.headers["x-real-ip"]
  });
});

