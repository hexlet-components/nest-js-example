import "dotenv/config";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { randomUUID } from "node:crypto";
import pg from "pg";
import { expect, it } from "vitest";
const run = promisify(execFile);

it("applies every migration to an empty database", { timeout: 30000 }, async () => {
  const name = `migration_${randomUUID().replaceAll("-", "")}`;
  const admin = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await admin.connect();
  await admin.query(`CREATE DATABASE ${name}`);
  const url = new URL(process.env.DATABASE_URL!);
  url.pathname = `/${name}`;
  const client = new pg.Client({ connectionString: url.toString() });
  try {
    await run(process.execPath, ["node_modules/drizzle-kit/bin.cjs", "migrate"], {
      env: { ...process.env, DATABASE_URL: url.toString() },
    });
    await client.connect();
    const columns = await client.query(
      "SELECT table_name,column_name,is_nullable FROM information_schema.columns WHERE table_schema='public' AND column_name IN ('owner_id','project_id') ORDER BY table_name",
    );
    expect(columns.rows).toEqual([
      { table_name: "projects", column_name: "owner_id", is_nullable: "NO" },
      { table_name: "tasks", column_name: "project_id", is_nullable: "NO" },
    ]);
    const user = await client.query<{ id: string }>(
      "INSERT INTO users(email,password_hash)VALUES('ada@example.com','hash')RETURNING id",
    );
    const project = await client.query<{ id: string }>(
      "INSERT INTO projects(name,owner_id)VALUES('Learning',$1)RETURNING id",
      [user.rows[0]!.id],
    );
    await expect(
      client.query("INSERT INTO tasks(title,status,project_id)VALUES('Task','unknown',$1)", [
        project.rows[0]!.id,
      ]),
    ).rejects.toMatchObject({ code: "23514", constraint: "tasks_status_check" });
  } finally {
    await client.end();
    await admin.query(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`);
    await admin.end();
  }
});
