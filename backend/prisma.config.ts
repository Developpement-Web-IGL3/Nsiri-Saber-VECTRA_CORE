import "dotenv/config";
import { defineConfig } from "prisma/config";

const datasourceUrl =
  process.env["DATABASE_URL"] ??
  "postgresql://vectra_core:local-placeholder@localhost:5432/vectra_core?schema=public";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: datasourceUrl },
});
