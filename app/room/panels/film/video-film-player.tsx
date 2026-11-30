"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Captions, CaptionsOff, Volume2, VolumeX } from "lucide-react";
import { clack, tap, tick } from "./sfx";
import { media } from "app/room/media";
import { room } from "app/room/store";

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const counter = (s: number) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s / 60) % 60);
  const ss = Math.floor(s % 60);
  return `${String(h).padStart(1, "0")}:${String(m).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
};

export type VideoChapter = { at: number; title: string; short?: string };
export type VideoCaption = { from: number; to: number; text: string; sub?: string };

/**
 * Plays a baked mp4 film inside the site's VHS chrome. The video element is
 * the clock; everything else (chapters, captions, deck keys) reads off it.
 * Used for Architect (`public/video/architect-film.mp4`), which was rendered
 * out of `.agents/film` with the narration already baked in.
 */
export default function VideoFilmPlayer({
  src,
  duration,
  title,
  badge,
  chapters,
  captions,
}: {
  src: string;
  duration: number;
  title: string;
  badge?: ReactNode;
  chapters: VideoChapter[];
  captions?: VideoCaption[];
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [needsTap, setNeedsTap] = useState(false);

  const segEnd = useCallback(
    (i: number) => (i + 1 < chapters.length ? chapters[i + 1].at : duration),
    [chapters, duration],
  );

  const toggle = useCallback(() => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      if (v.currentTime >= duration - 0.05) v.currentTime = 0;
      v.play().catch(() => setNeedsTap(true));
    } else v.pause();
  }, [duration]);
  const toggleWithSound = useCallback(() => { clack(); toggle(); }, [toggle]);

  const seek = useCallback(
    (to: number) => {
      const v = video.current;
      if (!v) return;
      const s = Math.min(duration, Math.max(0, to));
      v.currentTime = s;
      setT(s);
    },
    [duration],
  );

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.muted = muted;
  }, [muted]);

  // autoplay; reduced motion starts paused on a title-ish frame
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.currentTime = 5;
      setPlaying(false);
      return;
    }
    v.play()
      .then(() => setNeedsTap(false))
      .catch(() => setNeedsTap(true));
    // leaving the panel (or tab) while playing must never leave the music hidden
    return () => room.setFilmPlaying(false);
  }, []);

  const chapterIndex = Math.max(0, chapters.map((c) => c.at).filter((at) => t >= at).length - 1);
  const mode = playing ? "PLAY ▶" : t >= duration - 0.05 ? "STOP ■" : "PAUSE ❚❚";
  const ended = t >= duration - 0.05;
  const caption = captions?.find((c) => t >= c.from && t <= c.to);

  return (
    <>
      <div className="vhs-tv rounded-[18px] p-2.5 sm:p-3.5">
        <div className={`vhs-screen group relative aspect-video overflow-hidden rounded-[14px] bg-[#0a0d14] ${playing ? "" : "vhs-paused"}`}>
          <div className="vhs-picture absolute inset-0" onClick={toggleWithSound}>
            <video
              ref={video}
              src={src}
              className="h-full w-full object-cover"
              preload="metadata"
              playsInline
              onPlay={() => {
                setPlaying(true);
                setNeedsTap(false);
                // duck + hide the background music while the film plays
                media.pause();
                room.setFilmPlaying(true);
              }}
              onPause={() => {
                setPlaying(false);
                room.setFilmPlaying(false);
              }}
              onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
              onEnded={() => {
                setPlaying(false);
                room.setFilmPlaying(false);
              }}
            />
          </div>

          {/* tape artefacts over the picture */}
          <div className="vhs-scanlines pointer-events-none absolute inset-0" aria-hidden />
          <div className="vhs-noise pointer-events-none absolute -inset-[50%]" aria-hidden />
          <div className="vhs-tracking pointer-events-none absolute inset-x-0 h-[9%]" aria-hidden />
          <div className="vhs-glass pointer-events-none absolute inset-0" aria-hidden />

          {/* VCR on-screen display */}
          <div className="vhs-osd pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3 sm:p-5">
            <div className="leading-[0.95]">
              <p className="text-[20px] sm:text-[30px]">{mode}</p>
              <p className="mt-1 text-[15px] opacity-90 sm:text-[22px]">
                CH {chapterIndex + 1} · {chapters[chapterIndex]?.title.toUpperCase()}
              </p>
            </div>
            <div className="flex items-start gap-3 text-right leading-[0.95]">
              <div className="hidden sm:block">
                <p className="text-[30px]">SP</p>
                <p className="mt-1 text-[22px] tabular-nums">{counter(t)}</p>
              </div>
              <div className="pointer-events-auto flex items-center gap-1.5">
                <IconBtn label={captionsOn ? "Hide captions" : "Show captions"} on={captionsOn} onClick={() => setCaptionsOn((v) => !v)}>
                  {captionsOn ? <Captions size={16} /> : <CaptionsOff size={16} />}
                </IconBtn>
                <IconBtn label={muted ? "Unmute narration" : "Mute narration"} on={!muted} onClick={() => setMuted((v) => !v)}>
                  {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </IconBtn>
              </div>
            </div>
          </div>

          {/* paused / ended / sound blocked */}
          {(!playing || needsTap) && (
            <button
              onClick={toggleWithSound}
              aria-label={ended ? "Replay" : "Play with sound"}
              className="vhs-osd vhs-blink absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 border-2 border-current bg-[#0018a8]/70 px-4 py-1 text-[24px] sm:px-6 sm:text-[36px]"
            >
              {ended ? "↺ REWIND" : needsTap && playing ? "▶ PRESS FOR SOUND" : "▶ PLAY"}
            </button>
          )}

          {/* captions, as VCR subtitles. The baked video also has on-screen
              yellow captions; these over-captions stay off by default on
              phones (they're a desktop nicety). */}
          {captionsOn && caption && (
            <div className="pointer-events-none absolute inset-x-4 bottom-4 hidden text-center sm:inset-x-10 sm:bottom-6 sm:block">
              <p className="vhs-osd inline bg-black/75 px-2 text-[26px] leading-[1.15] [box-decoration-break:clone] sm:text-[34px]">{caption.text}</p>
              {caption.sub && (
                <p className="mt-1.5">
                  <span className="vhs-osd bg-black/75 px-2 text-[18px] leading-[1.2] !text-[#ffe38a] [box-decoration-break:clone] sm:text-[22px]">{caption.sub}</span>
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* the deck: a cassette label + VCR transport keys */}
      <div className="vhs-deck mt-3 flex flex-wrap items-center gap-3 rounded-[10px] px-3 py-2.5 sm:flex-nowrap sm:gap-4 sm:px-4">
        <div className="vhs-label hidden min-w-0 shrink-0 items-center gap-2 px-3 py-1 sm:flex">
          {badge}
          <div className="min-w-0 leading-tight">
            <p className="font-marker truncate text-[15px] !text-[#1a120a]">{title}</p>
            <p className="font-hand text-[12px] opacity-75">T-120 · VHS · {fmt(duration)}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <DeckKey label="Rewind 10 seconds" onClick={() => seek(t - 10)}>◀◀</DeckKey>
          <DeckKey label={ended ? "Replay" : playing ? "Pause" : "Play"} onClick={toggle} wide lit={playing}>
            {ended ? "↺" : playing ? "❚❚" : "▶"}
          </DeckKey>
          <DeckKey label="Fast-forward 10 seconds" onClick={() => seek(t + 10)}>▶▶</DeckKey>
        </div>

        {/* chapter ticks — plain tape segments; the OSD above carries the
            chapter name, and a VCR-style tooltip floats on hover */}
        <div className="relative min-w-0 flex-1 basis-full sm:basis-auto">
          <div className="flex gap-1">
            {chapters.map((c, i) => {
              const len = segEnd(i) - c.at;
              const fill = Math.min(1, Math.max(0, (t - c.at) / len));
              const active = i === chapterIndex;
              return (
                <button
                  key={c.at}
                  onClick={() => { tick(); seek(c.at); }}
                  aria-label={`Jump to ${c.title}`}
                  style={{ flex: len }}
                  className="group/seg relative min-w-0 pt-4 text-left"
                >
                  {/* hover tooltip: the chapter name, VCR-style */}
                  <span className="vhs-lcd pointer-events-none absolute -top-1 left-0 z-10 hidden whitespace-nowrap rounded-[3px] bg-black/85 px-1.5 py-0.5 text-[13px] leading-none text-[#ffb347] opacity-0 shadow-[0_2px_8px_rgba(0,0,0,0.6)] transition-opacity duration-100 group-hover/seg:opacity-100 sm:block">
                    {String(i + 1).padStart(2, "0")} · {c.title}
                  </span>
                  <span className={`relative block h-1.5 overflow-hidden rounded-[1px] transition-colors ${active ? "bg-[#3a2a10]" : "bg-black/60"} shadow-[inset_0_1px_1px_rgba(0,0,0,0.8)] group-hover/seg:bg-black/45`}>
                    <span
                      className="absolute inset-y-0 left-0"
                      style={{
                        width: `${fill * 100}%`,
                        background: active ? "#ffb347" : "rgba(255,179,71,0.45)",
                        boxShadow: active ? "0 0 6px #ffb347" : "none",
                      }}
                    />
                  </span>
                </button>
              );
            })}
          </div>
          <input
            type="range"
            min={0}
            max={duration}
            step={0.01}
            value={t}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Seek"
            className="absolute inset-x-0 bottom-[-4px] h-3 w-full cursor-pointer opacity-0"
          />
        </div>

        <span className="vhs-lcd shrink-0 rounded-[3px] bg-black/70 px-2 py-0.5 text-[20px] leading-none tabular-nums shadow-[inset_0_1px_2px_rgba(0,0,0,0.9)]">
          {counter(t)}
        </span>
      </div>

      {/* phones: captions sit under the picture instead of over it */}
      {captionsOn && caption && (
        <div className="mt-3 bg-black px-4 py-3 sm:hidden">
          <p className="vhs-osd text-[22px] leading-tight">{caption.text}</p>
          {caption.sub && <p className="vhs-osd mt-1 text-[17px] leading-snug !text-[#ffe38a]">{caption.sub}</p>}
        </div>
      )}
    </>
  );
}

function IconBtn({
  on,
  label,
  onClick,
  children,
}: {
  on: boolean;
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() => { tap(); onClick(); }}
      aria-label={label}
      aria-pressed={on}
      className={`vhs-osd grid size-7 place-items-center rounded-[4px] border border-current/60 text-[#ffe38a] transition sm:size-8 ${on ? "bg-black/60" : "bg-black/30"}`}
    >
      {children}
    </button>
  );
}

function DeckKey({
  children,
  onClick,
  label,
  wide,
  lit,
}: {
  children: ReactNode;
  onClick: () => void;
  label: string;
  wide?: boolean;
  lit?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => { clack(); onClick(); }}
      aria-label={label}
      className={`vhs-deck-key grid h-9 place-items-center rounded-[6px] px-3 text-[15px] leading-none transition sm:h-10 sm:px-4 ${wide ? "min-w-[56px]" : ""} ${lit ? "vhs-deck-key--lit" : ""}`}
    >
      {children}
    </button>
  );
}
