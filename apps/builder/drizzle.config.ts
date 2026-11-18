import { config } from "dotenv";
import type { Config } from "drizzle-kit";

config({ path: ".env.local" });

const url = process.env.DATABASE_URL;

if (!url) throw new Error("DATABASE_URL missing from .env.local");

export default {
	schema: "./lib/db/schema.ts",
	out: "./drizzle",
	dialect: "postgresql",
	dbCredentials: { url },
} satisfies Config;
