import data from "./links.json";

export type Link = {
  section: "projects" | "social" | "contact";
  title_en: string;
  title_es: string;
  note_en: string;
  note_es: string;
  url: string;
  icon?: string;
  /** Where a link gets a special spot. Without it, projects show as a plain row. */
  style?: "featured" | "card" | "wave" | "banner";
  logo?: string;
  /** Screenshot for the featured card and the footer strip. */
  shot?: string;
  badge?: string;
};

export const links = data as Link[];
