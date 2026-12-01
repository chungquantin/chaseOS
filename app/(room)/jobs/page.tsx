import type { Metadata } from "next";
import Link from "next/link";
import { chapters, cvSummary } from "app/data/career";
import { baseUrl } from "app/sitemap";
import { RoomExperience } from "app/room/room-experience";

export const metadata: Metadata = {
  title: "Past jobs — Tin Chung",
  description: cvSummary,
  alternates: { canonical: `${baseUrl}/jobs` },
  openGraph: {
    title: "Past jobs — Tin Chung",
    description: cvSummary,
    url: `${baseUrl}/jobs`,
    siteName: "chungquantin",
    type: "profile",
  },
};

export default function JobsPage() {
  const sorted = [...chapters].sort(
    (a, b) => Number(b.period.match(/\d{4}/)?.[0] ?? 0) - Number(a.period.match(/\d{4}/)?.[0] ?? 0)
  );
  return (
    <RoomExperience>
      {/* crawlable content — the 3D room overlays this */}
      <div className="pointer-events-auto absolute inset-x-4 top-[12vh] z-10 mx-auto max-w-[760px] sm:inset-x-8">
        <div className="nb-page -rotate-[0.2deg] px-5 py-4 sm:px-7">
          <h1 className="font-marker text-[30px] leading-tight text-[#2a1f14]">Past jobs</h1>
          <p className="font-hand mt-1 text-[16px] text-[#4a3520]">{cvSummary}</p>
          <ul className="mt-4 space-y-2.5 pb-2">
            {sorted.map((c) => (
              <li key={c.id} className="font-hand border-b border-dashed border-[#2a1f14]/15 pb-2 last:border-0">
                <Link href={`/jobs/${c.id}`} className="text-[17px] font-bold text-[#2a1f14] underline decoration-[#a65f0c]/40 underline-offset-2">
                  {c.company}
                </Link>
                <span className="text-[15px] text-[#4a3520]">
                  {" "}
                  — {c.role}, {c.period}
                </span>
                <p className="mt-0.5 line-clamp-2 text-[14px] leading-[22px] text-[#4a3520]/90">{c.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </RoomExperience>
  );
}
