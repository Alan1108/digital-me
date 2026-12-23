import data from "./links.json";

export const SECTIONS = ["projects", "social", "contact"] as const;
export type Section = (typeof SECTIONS)[number];

export type Link = {
  section: Section;
  title_en: string;
  title_es: string;
  note_en: string;
  note_es: string;
  url: string;
};

export const links = data as Link[];
