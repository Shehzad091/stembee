import { execFileSync } from "node:child_process";
import type { TestProject } from "vitest/node";

type Status = { API_URL: string; DB_URL: string; ANON_KEY: string; SERVICE_ROLE_KEY: string };

/**
 * Reads the local stack's URL and keys from the Supabase CLI and refuses to
 * run against anything that is not on this machine, so these tests can never
 * touch the live project.
 */
export default function setup(project: TestProject) {
  let raw: string;
  try {
    raw = execFileSync("npx", ["supabase", "status", "-o", "json"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch {
    throw new Error("Local Supabase is not running. Start it with: npx supabase start");
  }

  const status = JSON.parse(raw.slice(raw.indexOf("{"))) as Status;
  const host = new URL(status.API_URL).hostname;
  if (host !== "127.0.0.1" && host !== "localhost") {
    throw new Error(`Refusing to run database tests against ${host}`);
  }

  const dbHost = new URL(status.DB_URL).hostname;
  if (dbHost !== "127.0.0.1" && dbHost !== "localhost") {
    throw new Error(`Refusing to run database tests against ${dbHost}`);
  }

  project.provide("supabaseUrl", status.API_URL);
  project.provide("dbUrl", status.DB_URL);
  project.provide("anonKey", status.ANON_KEY);
  project.provide("serviceRoleKey", status.SERVICE_ROLE_KEY);
}

declare module "vitest" {
  export interface ProvidedContext {
    supabaseUrl: string;
    dbUrl: string;
    anonKey: string;
    serviceRoleKey: string;
  }
}
