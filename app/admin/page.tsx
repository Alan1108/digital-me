import type { Metadata } from "next";
import { SECTIONS, type Link } from "@/lib/links";
import { supabaseKey, supabaseUrl } from "@/lib/env";
import { serverClient } from "@/lib/supabase-server";
import { deleteLink, moveLink, saveLink, signIn, signOut } from "./actions";

export const metadata: Metadata = { title: "Admin | Links", robots: { index: false } };
export const dynamic = "force-dynamic";

const errors: Record<string, string> = {
  signin: "Sign in failed. Try again.",
  invalid: "A title and a URL starting with https://, http:// or mailto: are required.",
  save: "The change was not saved. Try again.",
};

function LinkForm({ link }: { link?: Link }) {
  return (
    <form action={saveLink} className="fields">
      <input type="hidden" name="id" value={link?.id ?? ""} />
      <label>Title (EN)<input name="title_en" defaultValue={link?.title_en} required /></label>
      <label>Title (ES)<input name="title_es" defaultValue={link?.title_es} placeholder="Same as EN" /></label>
      <label>Note (EN)<input name="note_en" defaultValue={link?.note_en} /></label>
      <label>Note (ES)<input name="note_es" defaultValue={link?.note_es} /></label>
      <label className="wide">URL<input name="url" defaultValue={link?.url} required placeholder="https://" /></label>
      <label>
        Section
        <select name="section" defaultValue={link?.section ?? "projects"}>
          {SECTIONS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label className="check"><input type="checkbox" name="visible" defaultChecked={link?.visible ?? true} /> Visible</label>
      <button className="wide primary">{link ? "Save" : "Add link"}</button>
    </form>
  );
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  const { error, saved } = await searchParams;
  if (!supabaseUrl || !supabaseKey) {
    return <main className="page"><h1>Admin</h1><p>Supabase is not configured yet. See README.md.</p></main>;
  }

  const supabase = await serverClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: isAdmin } = user ? await supabase.rpc("is_admin") : { data: false };

  if (!isAdmin) {
    return (
      <main className="page">
        <h1>Admin</h1>
        {error && <p role="alert">{errors[error]}</p>}
        {user ? (
          <>
            <p>This GitHub account does not have access.</p>
            <form action={signOut}><button>Sign out</button></form>
          </>
        ) : (
          <form action={signIn}><button className="primary">Sign in with GitHub</button></form>
        )}
      </main>
    );
  }

  const { data, error: loadError } = await supabase.from("links").select("*").order("position");
  if (loadError) throw new Error(loadError.message);
  const links = data as Link[];

  return (
    <main className="page admin">
      <div className="bar">
        <h1>Links</h1>
        <a href="/">View page</a>
        <form action={signOut}><button>Sign out</button></form>
      </div>
      {error && <p role="alert">{errors[error]}</p>}
      {saved && <p role="status">Saved.</p>}

      <details className="card-box">
        <summary>+ New link</summary>
        <LinkForm />
      </details>

      {SECTIONS.map((section) => (
        <section key={section}>
          <h2>{section}</h2>
          {links.filter((l) => l.section === section).map((l) => (
            <div key={l.id} className="row">
              <details className="card-box">
                <summary>{l.title_en} {l.note_en && <small>{l.note_en}</small>} {!l.visible && <em>hidden</em>}</summary>
                <LinkForm key={JSON.stringify(l)} link={l} />
                <details>
                  <summary>Delete</summary>
                  <form action={deleteLink}>
                    <input type="hidden" name="id" value={l.id} />
                    <button className="danger">Delete “{l.title_en}” for good</button>
                  </form>
                </details>
              </details>
              <form action={moveLink} className="move">
                <input type="hidden" name="id" value={l.id} />
                <button name="direction" value="up" aria-label={`Move ${l.title_en} up`}>↑</button>
                <button name="direction" value="down" aria-label={`Move ${l.title_en} down`}>↓</button>
              </form>
            </div>
          ))}
        </section>
      ))}
    </main>
  );
}
