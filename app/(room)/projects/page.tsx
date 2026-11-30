import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BUILT_APPS } from "app/data/apps";
import { baseUrl } from "app/sitemap";
import { RoomExperience } from "app/room/room-experience";
import { AppContent, chipStyle, getApp } from "app/room/deep-content";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Projects — Tin Chung",
  description: "Open-source work, apps and infrastructure I've built and shipped.",
  alternates: { canonical: `${baseUrl}/projects` },
  openGraph: {
    title: "Projects — Tin Chung",
    description: "Open-source work, apps and infrastructure I've built and shipped.",
    url: `${baseUrl}/projects`,
    siteName: "chungquantin",
  },
};

/** The display case: built apps + a crawlable list. GitHub repos are added by the room panel. */
export default function ProjectsPage() {
  return (
    <RoomExperience>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Projects by Tin Chung",
            itemListElement: BUILT_APPS.map((a, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: a.name,
              url: `${baseUrl}/apps/${a.id}`,
            })),
          }),
        }}
      />
      <div className="pointer-events-auto absolute inset-x-4 top-[10vh] z-10 mx-auto max-w-[760px] sm:inset-x-8">
        <div className="nb-page -rotate-[0.2deg] px-5 py-4 sm:px-7">
          <h1 className="font-marker text-[30px] leading-tight text-[#2a1f14]">Projects</h1>
          <p className="font-hand mt-1 text-[16px] text-[#4a3520]">Things I've built and shipped in the open.</p>
          <ul className="mt-4 space-y-2.5 pb-2">
            {BUILT_APPS.map((a) => (
              <li key={a.id} className="font-hand border-b border-dashed border-[#2a1f14]/15 pb-2 last:border-0">
                <Link href={`/apps/${a.id}`} className="text-[17px] font-bold text-[#2a1f14] underline decoration-[#a65f0c]/40 underline-offset-2">
                  {a.name}
                </Link>
                <span className="text-[15px] text-[#4a3520]"> — {a.tagline}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </RoomExperience>
  );
}
