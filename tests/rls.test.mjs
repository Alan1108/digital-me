// Runs the real migrations on an in-memory Postgres with a minimal stand-in for Supabase auth.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const ADMIN = "00000000-0000-0000-0000-000000000001";
const OTHER = "00000000-0000-0000-0000-000000000002";

test("only the admin GitHub account can change links", async () => {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.identities (user_id uuid, provider text, provider_id text);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
    insert into auth.identities values ('${ADMIN}', 'github', '49099639'), ('${OTHER}', 'github', '1');
  `);
  for (const f of ["0001_links.sql", "0002_seed.sql"]) {
    await db.exec(readFileSync(new URL(`../supabase/migrations/${f}`, import.meta.url), "utf8"));
  }
  await db.exec("update public.links set visible = false where title_en = 'Notara'");
  const as = async (role, uid) => db.exec(`reset role; set test.uid = '${uid}'; set role ${role};`);
  const count = async () => (await db.query("select count(*)::int n from public.links")).rows[0].n;
  const insert = "insert into public.links (section, title_en, title_es, url) values ('social','x','x','https://x.test')";

  await as("anon", "");
  assert.equal(await count(), 13);
  await assert.rejects(db.query(insert), /permission denied/);
  await assert.rejects(db.query("delete from public.links"), /permission denied/);

  await as("authenticated", OTHER);
  assert.equal(await count(), 13);
  await assert.rejects(db.query(insert), /row-level security/);
  assert.equal((await db.query("update public.links set title_en = 'hacked'")).affectedRows, 0);
  assert.equal((await db.query("delete from public.links")).affectedRows, 0);

  await as("authenticated", ADMIN);
  assert.equal(await count(), 14);
  await db.query(insert);
  assert.equal(await count(), 15);
  await assert.rejects(db.query("update public.links set url = 'javascript:alert(1)'"), /check constraint/);
});
