import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// The Prisma CLI does not read .env.local; Next.js does. Vercel/CI set real env vars instead.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // CLI (migrate, studio) needs a session connection, not the transaction pooler the app uses.
  // Optional so `prisma generate` (postinstall) works where no database URL is set.
  datasource: { url: process.env.DIRECT_URL },
});
