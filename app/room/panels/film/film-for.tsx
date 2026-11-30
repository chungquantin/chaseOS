"use client";

import type { ReactNode } from "react";
import type { ChapterId } from "app/data/career";
import VideoFilmPlayer, { type VideoChapter } from "./video-film-player";

// The Architect film: a 1:57 mp4 rendered from .agents/film, with Christian
// narration baked in. Chapter times come from the per-scene VO clip lengths,
// so the VHS deck's chapter markers line up with the picture.
const ARCHITECT_SCENES: VideoChapter[] = [
  { at:   0.00, short: "Open",     title: "The exchange opens" },
  { at:  11.76, short: "Arrive",   title: "Arrival" },
  { at:  17.68, short: "0 → 1",    title: "Architect Inference, zero to one" },
  { at:  27.68, short: "Gateways", title: "LLM gateways" },
  { at:  40.72, short: "Auction",  title: "The auction" },
  { at:  49.28, short: "Rules",    title: "Buyer-set rules" },
  { at:  58.16, short: "Cap",      title: "Cap before token 1" },
  { at:  65.12, short: "One key",  title: "OpenAI + Anthropic, one key" },
  { at:  73.92, short: "Bills",    title: "Benchmarks & itemised bills" },
  { at:  82.64, short: "AX",       title: "Enter AX, perpetual futures" },
  { at:  92.88, short: "OMS",      title: "OMS in Rust" },
  { at:  98.80, short: "Risk",     title: "Risk engine" },
  { at: 105.84, short: "MM",       title: "Market maker" },
];
const ARCHITECT_DURATION = 116.87;
const ARCHITECT_SRC = "/video/architect-film.mp4";

/** The film for a job, if it has one. */
export default function FilmFor({ id, title, badge }: { id: ChapterId; title: string; badge?: ReactNode }) {
  if (id === "architect") {
    return (
      <VideoFilmPlayer
        src={ARCHITECT_SRC}
        duration={ARCHITECT_DURATION}
        title={title}
        badge={badge}
        chapters={ARCHITECT_SCENES}
      />
    );
  }
  return null;
}
