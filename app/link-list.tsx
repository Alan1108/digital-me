"use client";

import Image from "next/image";
import { useEffect, useSyncExternalStore } from "react";
import { LuArrowRight, LuChevronRight, LuSparkle } from "react-icons/lu";
import type { Link } from "@/lib/links";
import Icon from "./icons";

type Lang = "en" | "es";

const text = {
  en: {
    badge: ["Fullstack", "Developer"], tags: "Web • Mobile • Backend", featured: "Featured", read: "Read", social: "Social links",
    bio: "I build web and mobile apps with React, React Native and NestJS.",
  },
  es: {
    badge: ["Desarrollador", "Fullstack"], tags: "Web • Móvil • Backend", featured: "Destacado", read: "Leer", social: "Redes sociales",
    bio: "Construyo apps web y móviles con React, React Native y NestJS.",
  },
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

// Fixed heights so the server and the browser draw the same waveform.
const WAVE = [6, 10, 16, 9, 22, 14, 26, 12, 18, 8, 14, 20, 11, 24, 15, 9, 17, 12, 7, 10];

const external = (url: string) => (url.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" });

export default function LinkList({ links }: { links: Link[] }) {
  const lang = useSyncExternalStore(subscribe, readLang, () => "en" as Lang);
  const t = text[lang];
  const title = (l: Link) => l[`title_${lang}`];
  const note = (l: Link) => l[`note_${lang}`];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const social = links.filter((l) => l.section === "social");
  const contact = links.filter((l) => l.section === "contact");
  const featured = links.find((l) => l.style === "featured");
  const cards = links.filter((l) => l.style === "card");
  const waves = links.filter((l) => l.style === "wave");
  const banners = links.filter((l) => l.style === "banner");
  const rows = links.filter((l) => l.section === "projects" && !l.style);
  const shots = links.filter((l) => l.shot);

  const mark = (l: Link) =>
    l.logo ? (
      // eslint-disable-next-line @next/next/no-img-element
      <span className="tile logo"><img src={l.logo} alt="" /></span>
    ) : (
      <span className="tile"><Icon name={l.icon} /></span>
    );

  const row = (l: Link, className = "") => (
    <a key={l.url} className={`row ${className}`} href={l.url} {...external(l.url)}>
      {mark(l)}
      <span className="label">
        <strong>{title(l)}</strong>
        {note(l) && <small>{note(l)}</small>}
      </span>
      {l.style === "banner" ? (
        <span className="pill">{t.read} <LuArrowRight aria-hidden="true" /></span>
      ) : (
        <LuChevronRight aria-hidden="true" className="chevron" />
      )}
    </a>
  );

  return (
    <main className="page">
      <div className="top">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/aibm-logo.svg" alt="aibm.dev" className="brand" />
        <div className="lang" role="group" aria-label="Language / Idioma">
          {(["es", "en"] as const).map((l) => (
            <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <header>
        <div className="stage">
          <span className="orbit one" /><span className="orbit two" />
          <span className="ball a" /><span className="ball b" /><span className="ball c" /><span className="ball d" />
          <div className="blob">
            <Image src="/profile.jpg" alt="Alan Bermudez" width={440} height={440} priority />
          </div>
          <span className="badge">{t.badge[0]}<br />{t.badge[1]} <LuSparkle aria-hidden="true" /></span>
          <nav className="rail" aria-label={t.social}>
            {social.map((l) => (
              <a key={l.url} href={l.url} {...external(l.url)} aria-label={`${title(l)} ${note(l)}`} title={`${title(l)} ${note(l)}`}>
                <Icon name={l.icon} />
                {l.badge && <b>{l.badge}</b>}
              </a>
            ))}
          </nav>
        </div>
        <h1>Alan Bermudez</h1>
        <p className="tags">{t.tags}</p>
        <p className="bio">{t.bio}</p>
        <div className="actions">
          {contact.map((l) => (
            <a key={l.url} href={l.url} {...external(l.url)} className={l.url.startsWith("mailto:") ? "primary" : ""}>
              <Icon name={l.icon} /> {title(l)}
              {l.url.startsWith("mailto:") && <LuArrowRight aria-hidden="true" />}
            </a>
          ))}
        </div>
      </header>

      <div className={featured && cards.length ? "bento" : "stack"}>
        {featured && (
          <a className="featured" href={featured.url} {...external(featured.url)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {featured.shot && <img src={featured.shot} alt="" />}
            <span className="chip"><LuSparkle aria-hidden="true" /> {t.featured}</span>
            <strong>{title(featured)}</strong>
            <small>{note(featured)}</small>
            <span className="go"><LuArrowRight aria-hidden="true" /></span>
          </a>
        )}
        <div className="stack">{cards.map((l) => row(l))}</div>
      </div>

      <div className="stack">
        {waves.map((l) => (
          <a key={l.url} className="player" href={l.url} {...external(l.url)}>
            {mark(l)}
            <span className="label">
              <strong>{title(l)}</strong>
              <small>{note(l)}</small>
            </span>
            <span className="wave" aria-hidden="true">
              {WAVE.map((h, i) => <i key={i} style={{ height: h, animationDelay: `${(i % 7) * -0.17}s` }} />)}
            </span>
            <span className="go"><LuChevronRight aria-hidden="true" /></span>
          </a>
        ))}
        {banners.map((l) => row(l, "wide"))}
        {rows.map((l) => row(l, "wide"))}
      </div>

      {/* The list is drawn twice so the strip can loop; the copy is hidden from keyboard and screen readers. */}
      <div className="marquee">
        <div className="track">
          {[false, true].map((copy) => (
            <div key={String(copy)} className={copy ? "set copy" : "set"} aria-hidden={copy || undefined}>
              {shots.map((l) => (
                <a key={l.url} href={l.url} {...external(l.url)} tabIndex={copy ? -1 : undefined}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={l.shot} alt={title(l)} />
                  <span>{title(l)}</span>
                </a>
              ))}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
