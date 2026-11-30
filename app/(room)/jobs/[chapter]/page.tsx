import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { chapters, type ChapterId } from "app/data/career";
import { baseUrl } from "app/sitemap";
import { RoomExperience } from "app/room/room-experience";
import { ChapterContent, getChapter } from "app/room/deep-content";

export function generateStaticParams() {
  return chapters.map((c) => ({ chapter: c.id }));
}

export function generateMetadata({ params }: { params: { chapter: string } }): Metadata {
  const c = getChapter(params.chapter);
  if (!c) return {};
  const title = `${c.role} at ${c.company} — Tin Chung`;
  const description = c.summary;
  return {
    title,
    description,
    keywords: [...c.stack, c.company, c.role, "Tin Chung", "software engineer"],
    alternates: { canonical: `${baseUrl}/jobs/${c.id}` },
    openGraph: {
      title,
      description,
      url: `${baseUrl}/jobs/${c.id}`,
      siteName: "chungquantin",
      type: "article",
      authors: ["Tin Chung"],
    },
    twitter: {
      card: "summary",
      title,
      description,
      creator: "@chungquantin",
    },
  };
}

export default function ChapterPage({ params }: { params: { chapter: string } }) {
  const c = getChapter(params.chapter);
  if (!c) notFound();
  return (
    <RoomExperience>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: "Tin Chung",
            url: baseUrl,
            jobTitle: c.role,
            worksFor: {
              "@type": "Organization",
              name: c.company,
              ...(c.org.website ? { url: c.org.website } : {}),
            },
          }),
        }}
      />
      {/* crawlable content — the room renders the same sheet as a paper overlay */}
      <div className="pointer-events-auto absolute inset-x-4 top-[10vh] z-10 mx-auto max-w-[720px] sm:inset-x-8">
        <div className="nb-page -rotate-[0.2deg] px-1 py-2 sm:px-4">
          <ChapterContent id={c.id} />
        </div>
      </div>
    </RoomExperience>
  );
}

