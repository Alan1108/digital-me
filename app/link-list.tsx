"use client";

import Image from "next/image";
import { useEffect, useSyncExternalStore } from "react";
import { SECTIONS, type Link } from "@/lib/links";

type Lang = "en" | "es";

const text = {
  en: { role: "Senior Fullstack Developer", projects: "Projects", social: "Social", contact: "About & contact" },
  es: { role: "Desarrollador Fullstack Senior", projects: "Proyectos", social: "Redes", contact: "Sobre mí y contacto" },
};

const listeners = new Set<() => void>();
let chosen: Lang | null = null;

function readLang(): Lang {
  if (chosen) return chosen;
  let saved: string | null = null;
  try {
    saved = localStorage.getItem("lang");
  } catch {}
  if (saved === "en" || saved === "es") return saved;
  return navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
}

function setLang(lang: Lang) {
  chosen = lang;
  try {
    localStorage.setItem("lang", lang);
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export default function LinkList({ links }: { links: Link[] }) {
  const lang = useSyncExternalStore(subscribe, readLang, () => "en" as Lang);
  const t = text[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <main className="page">
      <div className="lang" role="group" aria-label="Language / Idioma">
        {(["es", "en"] as const).map((l) => (
          <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>
            {l.toUpperCase()}
          </button>
        ))}
      </div>

      <header>
        <Image src="/profile.jpg" alt="Alan Bermudez" width={112} height={112} priority className="avatar" />
        <h1>Alan Bermudez</h1>
        <p>{t.role}</p>
      </header>

      {SECTIONS.map((section) => {
        const items = links.filter((l) => l.section === section);
        if (!items.length) return null;
        return (
          <section key={section}>
            <h2>{t[section]}</h2>
            <ul>
              {items.map((l) => (
                <li key={l.url}>
                  <a
                    className="card"
                    href={l.url}
                    {...(l.url.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                  >
                    <span>
                      <strong>{l[`title_${lang}`]}</strong>
                      {l[`note_${lang}`] && <small>{l[`note_${lang}`]}</small>}
                    </span>
                    <span aria-hidden="true" className="arrow">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
