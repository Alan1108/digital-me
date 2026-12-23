import { createClient } from "@supabase/supabase-js";
import { supabaseKey, supabaseUrl } from "./env";
import seed from "./seed.json";

export const SECTIONS = ["projects", "social", "contact"] as const;
export type Section = (typeof SECTIONS)[number];

export type Link = {
  id: string;
  section: Section;
  title_en: string;
  title_es: string;
  note_en: string;
  note_es: string;
  url: string;
  position: number;
  visible: boolean;
};

export async function getPublicLinks(): Promise<Link[]> {
  // Without Supabase settings (local preview) show the starting list.
  if (!supabaseUrl || !supabaseKey) {
    return seed.map((l, i) => ({ ...l, section: l.section as Section, id: String(i), position: i, visible: true }));
  }
  const { data, error } = await createClient(supabaseUrl, supabaseKey)
    .from("links")
    .select("*")
    .eq("visible", true)
    .order("position");
  // Throwing keeps the last good page cached instead of replacing it with an empty one.
  if (error) throw new Error(`Could not load links: ${error.message}`);
  return data as Link[];
}
