import { chapters, type ChapterId } from "app/data/career";
import { BUILT_APPS, type BuiltApp } from "app/data/apps";
import { baseUrl } from "app/sitemap";

/**
 * Crawlable, link-driven content for the room's panels. Each page under
 * /jobs, /apps renders one of these as real DOM (not the canvas overlays),
 * so every job and app has a shareable, indexable URL.
 */

export function getChapter(id: string) {
  return chapters.find((c) => c.id === id);
}

export function getApp(id: string) {
  return BUILT_APPS.find((a) => a.id === id);
}

export const chipStyle = "font-hand inline-block rounded-md bg-[#fff6c9]/70 px-2.5 py-1 text-[14px] leading-tight text-[#4a3520] shadow-[0_1px_0_rgba(122,90,40,0.35)]";

/** A job chapter: identity + work history, on one page. */
export function ChapterContent({ id }: { id: ChapterId }) {
  const c = getChapter(id);
  if (!c) return null;
  const place = c.location?.split(",")[0] ?? "";
  return (
    <article className="mx-auto max-w-[720px] pl-4">
      <header className="flex flex-wrap items-baseline justify-between gap-2 pt-4">
        <p className="font-marker text-[34px] leading-tight text-[#2a1f14]">{c.company}</p>
        <p className="font-hand-sc text-[14px] text-[#6b4a2a]">
          {c.period}
          {place ? ` · ${place}` : ""}
        </p>
      </header>
      <p className="font-hand mt-1 text-[19px] font-bold text-[#2a1f14]">{c.role}</p>
      <p className="font-hand mt-4 text-[17px] leading-[28px] text-[#3a2c1a]">{c.summary}</p>

      <section className="mt-7">
        <h2 className="font-marker text-[19px] text-[#2a1f14]">What I did</h2>
        <ul className="mt-2 space-y-1.5">
          {c.bullets.map((b) => (
            <li key={b} className="font-hand flex gap-2 text-[16px] leading-[26px] text-[#3a2c1a]">
              <span aria-hidden>–</span>
              {b}
            </li>
          ))}
        </ul>
      </section>

      {c.metrics.length > 0 && (
        <section className="mt-7">
          <h2 className="font-marker text-[19px] text-[#2a1f14]">By the numbers</h2>
          <dl className="mt-2 flex flex-wrap gap-3">
            {c.metrics.map((m) => (
              <div key={m.label} className="rounded-xl bg-[#fdfaf0] px-4 py-2 shadow-[0_2px_0_rgba(122,90,40,0.25)]">
                <dt className="font-hand text-[12px] text-[#6b4a2a]">{m.label}</dt>
                <dd className="font-marker text-[22px] leading-tight text-[#a65f0c]">{m.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="mt-7">
        <h2 className="font-marker text-[19px] text-[#2a1f14]">Stack</h2>
        <ul className="mt-2 flex flex-wrap gap-2">
          {c.stack.map((s) => (
            <li key={s} className={chipStyle}>
              {s}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-7">
        <h2 className="font-marker text-[19px] text-[#2a1f14]">About {c.company}</h2>
        <p className="font-hand mt-2 text-[16px] leading-[26px] text-[#3a2c1a]">{c.org.oneLiner}</p>
        {c.org.website && (
          <a className="font-hand mt-2 inline-block text-[15px] text-[#a65f0c] underline underline-offset-2" href={c.org.website} target="_blank" rel="noreferrer">
            {c.org.website.replace(/^https?:\/\//, "")}
          </a>
        )}
      </section>

      <nav className="font-hand mt-9 flex flex-wrap items-center gap-3 border-t border-dashed border-[#2a1f14]/25 pt-4 pb-2 text-[15px]">
        <a className="font-hand-sc text-[14px] text-[#6b4a2a]" href={`${baseUrl}/jobs`}>
          ← All past jobs
        </a>
        <a className="font-hand-sc text-[14px] text-[#6b4a2a]" href={`${baseUrl}/`}>
          → Walk the room
        </a>
      </nav>
    </article>
  );
}

/** A built app: what it is, what I did, links. */
export function AppContent({ id }: { id: string }) {
  const app = getApp(id);
  if (!app) return null;
  return (
    <article className="mx-auto max-w-[720px] pl-4">
      <header className="flex flex-wrap items-baseline justify-between gap-2 pt-4">
        <p className="font-marker text-[34px] leading-tight text-[#2a1f14]">{app.name}</p>
        <p className="font-hand-sc text-[14px] text-[#6b4a2a]">{app.kind}</p>
      </header>
      <p className="font-hand mt-1 text-[18px] font-bold text-[#2a1f14]">{app.tagline}</p>
      <p className="font-hand mt-4 text-[17px] leading-[28px] text-[#3a2c1a]">{app.about}</p>

      <section className="mt-7">
        <h2 className="font-marker text-[19px] text-[#2a1f14]">What I built</h2>
        <ul className="mt-2 space-y-1.5">
          {app.built.map((b) => (
            <li key={b} className="font-hand flex gap-2 text-[16px] leading-[26px] text-[#3a2c1a]">
              <span aria-hidden>–</span>
              {b}
            </li>
          ))}
        </ul>
      </section>

      {app.stats && app.stats.length > 0 && (
        <section className="mt-7">
          <h2 className="font-marker text-[19px] text-[#2a1f14]">Reach</h2>
          <dl className="mt-2 flex flex-wrap gap-3">
            {app.stats.map((s) => (
              <div key={s.label} className="rounded-xl bg-[#fdfaf0] px-4 py-2 shadow-[0_2px_0_rgba(122,90,40,0.25)]">
                <dt className="font-hand text-[12px] text-[#6b4a2a]">{s.label}</dt>
                <dd className="font-marker text-[22px] leading-tight text-[#a65f0c]">{s.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="mt-7">
        <ul className="flex flex-wrap gap-2">
          {app.tags.map((t) => (
            <li key={t} className={chipStyle}>
              {t}
            </li>
          ))}
        </ul>
      </section>

      <a className="lamp-btn mt-6 inline-flex items-center gap-2 px-5 py-2 text-[15px] no-underline" href={app.url} target="_blank" rel="noreferrer">
        Open {app.name} ↗
      </a>

      <nav className="font-hand mt-8 flex flex-wrap items-center gap-3 border-t border-dashed border-[#2a1f14]/25 pt-4 pb-2 text-[15px]">
        <a className="font-hand-sc text-[14px] text-[#6b4a2a]" href={`${baseUrl}/`}>
          ← Back to the room
        </a>
      </nav>
    </article>
  );
}
