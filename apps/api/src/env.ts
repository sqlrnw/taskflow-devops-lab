import dotenv from "dotenv";
dotenv.config();

function must(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env: ${name}`);
  return v;
}

export const env = {
  port: Number(process.env.PORT ?? "8080"),
  databaseUrl: must("DATABASE_URL"),
  jwtSecret: must("JWT_SECRET"),
  corsOrigin: process.env.CORS_ORIGIN ?? "*"
};

