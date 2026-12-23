"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SECTIONS, type Section } from "@/lib/links";
import { serverClient } from "@/lib/supabase-server";

// Every write is also checked by row level security in the database.
async function adminClient() {
  const supabase = await serverClient();
  const { data } = await supabase.rpc("is_admin");
  if (data !== true) redirect("/admin");
  return supabase;
}

function done(error?: string): never {
  revalidatePath("/");
  redirect(error ? `/admin?error=${error}` : "/admin?saved=1");
}

export async function signIn() {
  const supabase = await serverClient();
  const origin = (await headers()).get("origin");
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "github",
    options: { redirectTo: `${origin}/auth/callback` },
  });
  if (error || !data.url) redirect("/admin?error=signin");
  redirect(data.url);
}

export async function signOut() {
  const supabase = await serverClient();
  await supabase.auth.signOut();
  redirect("/admin");
}

export async function saveLink(form: FormData) {
  const supabase = await adminClient();
  const field = (name: string) => String(form.get(name) ?? "").trim();
  const id = field("id");
  const section = field("section") as Section;
  const url = field("url");
  const title_en = field("title_en");
  const title_es = field("title_es") || title_en;
  if (!SECTIONS.includes(section) || !title_en || !/^(https?:\/\/|mailto:)/i.test(url)) done("invalid");

  const row = {
    section,
    url,
    title_en,
    title_es,
    note_en: field("note_en"),
    note_es: field("note_es"),
    visible: form.get("visible") === "on",
  };
  if (id) {
    const { error } = await supabase.from("links").update(row).eq("id", id);
    done(error ? "save" : undefined);
  }
  const { data: last } = await supabase.from("links").select("position").order("position", { ascending: false }).limit(1);
  const { error } = await supabase.from("links").insert({ ...row, position: (last?.[0]?.position ?? -1) + 1 });
  done(error ? "save" : undefined);
}

export async function deleteLink(form: FormData) {
  const supabase = await adminClient();
  const { error } = await supabase.from("links").delete().eq("id", String(form.get("id")));
  done(error ? "save" : undefined);
}

export async function moveLink(form: FormData) {
  const supabase = await adminClient();
  const id = String(form.get("id"));
  const step = form.get("direction") === "up" ? -1 : 1;
  const { data } = await supabase.from("links").select("*").order("position");
  const current = data?.find((l) => l.id === id);
  if (!data || !current) done("save");
  const group = data.filter((l) => l.section === current.section);
  const from = group.findIndex((l) => l.id === id);
  const other = group[from + step];
  if (!other) done();
  const results = await Promise.all([
    supabase.from("links").update({ position: other.position }).eq("id", current.id),
    supabase.from("links").update({ position: current.position }).eq("id", other.id),
  ]);
  done(results.some((r) => r.error) ? "save" : undefined);
}
