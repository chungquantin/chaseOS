import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BUILT_APPS } from "app/data/apps";
import { baseUrl } from "app/sitemap";
import { RoomExperience } from "app/room/room-experience";
import { AppContent, getApp } from "app/room/deep-content";

export function generateStaticParams() {
  return BUILT_APPS.map((a) => ({ app: a.id }));
}

export function generateMetadata({ params }: { params: { app: string } }): Metadata {
  const app = getApp(params.app);
  if (!app) return {};
  const title = `${app.name} — ${app.tagline}`;
  return {
    title: `${app.name} — Tin Chung`,
    description: app.about,
    keywords: [...app.tags, app.name, "Tin Chung"],
    alternates: { canonical: `${baseUrl}/apps/${app.id}` },
    openGraph: {
      title,
      description: app.tagline,
      url: `${baseUrl}/apps/${app.id}`,
      siteName: "chungquantin",
      type: "article",
      authors: ["Tin Chung"],
    },
    twitter: {
      card: "summary",
      title,
      description: app.tagline,
      creator: "@chungquantin",
    },
  };
}

export default function AppPage({ params }: { params: { app: string } }) {
  const app = getApp(params.app);
  if (!app) notFound();

  return (
    <RoomExperience>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: app.name,
            applicationCategory: app.kind,
            description: app.about,
            url: app.url,
            author: { "@type": "Person", name: "Tin Chung", url: baseUrl },
            ...(app.from ? { affiliation: { "@type": "Organization", name: app.from } } : {}),
          }),
        }}
      />
      <div className="pointer-events-auto absolute inset-x-4 top-[10vh] z-10 mx-auto max-w-[720px] sm:inset-x-8">
        <div className="nb-page -rotate-[0.2deg] px-1 py-2 sm:px-4">
          <AppContent id={app.id} />
        </div>
      </div>
    </RoomExperience>
  );
}
