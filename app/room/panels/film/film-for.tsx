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

// The R0GUE film: 8 scenes, 64s, brass-orerry palette. Chapters follow the
// VO clip lengths.
const ROGUE_CHAPTERS: VideoChapter[] = [
  { at:  0.00, short: "R0GUE",   title: "Joining R0GUE" },
  { at:  4.64, short: "SDK",     title: "The Polkadot SDK" },
  { at: 12.96, short: "Modules", title: "Runtime modules" },
  { at: 21.92, short: "ink!",    title: "ink! smart contracts" },
  { at: 29.92, short: "Weights", title: "Benchmarks & weights" },
  { at: 40.48, short: "XCM",     title: "XCM messaging" },
  { at: 49.28, short: "Pop",     title: "Pop CLI, open source" },
  { at: 56.96, short: "Close",   title: "A year of that" },
];
const ROGUE_DURATION = 63.94;
const ROGUE_SRC = "/video/rogue-film.mp4";

// The Rover film: 10 scenes, 81s, steel-blue + amber refinery palette.
// Chapters follow the VO clip lengths.
const ROVER_CHAPTERS: VideoChapter[] = [
  { at:  0.00, short: "Rover",   title: "Founding data engineer" },
  { at:  7.28, short: "Rivers",  title: "Chains don't pause" },
  { at: 17.28, short: "1 stream", title: "One stream, one shape" },
  { at: 24.00, short: "Indexer", title: "Substreams → ClickHouse" },
  { at: 30.96, short: "Rust",    title: "The ingestion layer" },
  { at: 38.00, short: "Schema",  title: "Blocks · txs · assets" },
  { at: 47.68, short: "DSL",     title: "A small language" },
  { at: 56.24, short: "60TB",    title: "RDS → ClickHouse" },
  { at: 62.00, short: "−80%",    title: "The bill, and Dagster" },
  { at: 71.84, short: "Close",   title: "The refinery keeps running" },
];
const ROVER_DURATION = 81.49;
const ROVER_SRC = "/video/rover-film.mp4";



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
  if (id === "rogue") {
    return (
      <VideoFilmPlayer
        src={ROGUE_SRC}
        duration={ROGUE_DURATION}
        title={title}
        badge={badge}
        chapters={ROGUE_CHAPTERS}
      />
    );
  }
  if (id === "rover") {
    return (
      <VideoFilmPlayer
        src={ROVER_SRC}
        duration={ROVER_DURATION}
        title={title}
        badge={badge}
        chapters={ROVER_CHAPTERS}
      />
    );
  }
  return null;
}
