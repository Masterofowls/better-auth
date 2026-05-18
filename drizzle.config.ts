import { defineConfig } from "drizzle-kit";

export default defineConfig({
  // Path to your schema file or directory containing schemas
  schema: "./auth-schema.ts", // Added "./" prefix for safety

  // Directory where migration files will be generated
  out: "./drizzle",

  // FIXED: Changed dialect from 'sqlite' to 'turso'
  dialect: "turso",

  // Database connection credentials
  dbCredentials: {
    url:
      process.env.DATABASE_URL ||
      "libsql://better-auth-masterofowls.aws-ap-south-1.turso.io",
    authToken: process.env.TURSO_AUTH_TOKEN, // Highly recommended if using production DBs
  },
});
