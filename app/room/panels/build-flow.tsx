"use client";

import { Fragment, useState } from "react";
import { motion } from "framer-motion";
import type { Chapter } from "app/data/career";

/** Company logo, or a monogram tile when there isn't one (or it fails to load). */
export function LogoTile({ org, size = 40, name }: { org: Chapter["org"]; size?: number; name?: string }) {
  const [broken, setBroken] = useState(false);
  return org.logo && !broken ? (
    <span
      className="grid shrink-0 place-items-center overflow-hidden rounded-[22%] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.12),inset_0_0_0_1px_rgba(0,0,0,0.06)]"
      style={{ width: size, height: size }}
    >
      <img src={org.logo} alt="" className="h-[78%] w-[78%] object-contain" onError={() => setBroken(true)} />
    </span>
  ) : (
    <span
      className="grid shrink-0 place-items-center rounded-[22%] font-serif font-bold text-white shadow-[0_1px_2px_rgba(0,0,0,0.15)]"
      style={{ width: size, height: size, background: org.brand, fontSize: size * 0.42 }}
    >
      {org.monogram ?? name?.slice(0, 1) ?? "•"}
    </span>
  );
}

/* ------------------------------------------------------------------ ink bits */

/** Deterministic pseudo-random from a seed, so wobbles never flicker. */
function rngFrom(seed: number) {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/**
 * A wobbly closed rectangle drawn freehand. The wobble is baked per-instance
 * from a seed so two boxes never match exactly.
 */
function HandFrame({ seed }: { seed: number }) {
  const r = rngFrom(seed);
  const j = 2;
  const tl = [r() * j, r() * j];
  const tr = [100 - r() * j, r() * j];
  const br = [100 - r() * j, 100 - r() * j * 3];
  const bl = [r() * j, 100 - r() * j * 3];
  const x1 = 35 + r() * 4, x2 = 65 - r() * 4;
  const y1 = 35 + r() * 5, y2 = 65 - r() * 5;
  const d = [
    `M ${tl[0]} ${tl[1]}`,
    `C ${x1} ${tl[1] - 0.8}, ${x2} ${tr[1] + 0.8}, ${tr[0]} ${tr[1]}`,
    `C ${tr[0] + 1} ${y1}, ${br[0] + 0.8} ${y2}, ${br[0]} ${br[1]}`,
    `C ${x2 + 2} ${br[1] + 0.8}, ${x1 - 2} ${bl[1] - 0.8}, ${bl[0]} ${bl[1]}`,
    `C ${bl[0] - 1} ${y2}, ${tl[0] - 0.8} ${y1}, ${tl[0]} ${tl[1]}`,
  ].join(" ");
  return (
    <svg className="hand-frame" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <path className="fp1" vectorEffect="non-scaling-stroke" d={d} />
      <path
        className="fp2"
        vectorEffect="non-scaling-stroke"
        style={{ transform: `translate(${(r() - 0.5) * 1.6}px, ${(r() - 0.5) * 1.6}px)` }}
        d={d}
      />
    </svg>
  );
}

/**
 * A short wobbly ink stroke drawn as SVG, used between flow boxes. Vertical in
 * the narrow column, a lazy rightward swoop when the flow runs across.
 */
function InkLink({ horizontal, seed }: { horizontal: boolean; seed: number }) {
  const r = rngFrom(seed);
  const w = +(r() * 4).toFixed(1);
  const w2 = +(r() * 3).toFixed(1);
  const d = horizontal
    ? `M1 20 C ${6 + w2} ${17 + w}, ${11 - w2} ${23 - w}, ${16 + w2} 19 S ${21 - w} 21, 22.5 20`
    : `M12 1 C ${9 + w} ${6 + w2}, ${15 - w} ${11 - w2}, ${11 + w2} 16 S ${13 + w} 21, 12 22.5`;
  return (
    <span className={`flow-link relative shrink-0 ${horizontal ? "flow-link--h" : ""}`} aria-hidden>
      <svg viewBox="0 0 24 40" className="flow-link-svg" preserveAspectRatio="none">
        <path className="flow-link-path" d={d} />
        <path className="flow-link-path flow-link-path--2" d={d} style={{ opacity: 0.3, strokeWidth: 1 }} />
        <path
          className="flow-link-head"
          d={horizontal ? "M22.5 20 L17.4 16.8 M22.5 20 L17.6 23.2" : "M12 22.5 L8.6 17.4 M12 22.5 L15.2 17.6"}
          strokeLinecap="round"
        />
      </svg>
      <span className="flow-packet absolute rounded-full" aria-hidden />
    </span>
  );
}

/* ------------------------------------------------------------------ doodles */

/**
 * Little freehand sketches that sit next to each flow step, so the diagram
 * reads as drawings rather than UI cards. Each returns a 64x40 doodle.
 * All strokes inherit `currentColor`.
 */
function Doodle({ kind, seed }: { kind: DoodleKind; seed: number }) {
  const r = rngFrom(seed);
  const j = () => (r() - 0.5) * 1.6; // small per-path wobble
  switch (kind) {
    case "browser": // your app / an endpoint
      return (
        <g>
          <rect x="4" y="5" width="46" height="30" rx="3" fill="none" />
          <path d={`M4 ${12 + j()} L50 ${11 + j()}`} />
          <circle cx="9" cy="8.6" r="1.1" fill="currentColor" stroke="none" />
          <circle cx="13" cy="8.6" r="1.1" fill="currentColor" stroke="none" />
          {/* a key ticking through */}
          <path d={`M14 24 L28 ${24 + j()} L34 20 L40 ${24 + j()}`} />
          <path d="M40 24 L44 24 M42 21.6 L42 26.4" />
        </g>
      );
    case "gateway": // two pillars with an arch
      return (
        <g>
          <path d={`M12 34 L11 ${10 + j()}`} />
          <path d={`M26 34 L27 ${9 + j()}`} />
          <path d={`M40 34 L39 ${10 + j()}`} />
          <path d={`M11 ${12 + j()} C 18 ${2 + j()}, 32 ${2 + j()}, 39 ${12 + j()}`} />
          {/* arrows passing through the arch */}
          <path d={`M2 40 L8 40 M6.5 38 L8.5 40 L6.5 42`} />
          <path d={`M42 40 L48 40 M46.5 38 L48.5 40 L46.5 42`} />
        </g>
      );
    case "gavel": // the auction
      return (
        <g>
          <path d={`M8 ${30 + j()} L20 ${20 + j()}`} />
          <rect x="16" y="8" width="16" height="12" rx="2" transform="rotate(18 24 14)" fill="none" />
          <path d={`M14 ${34 + j()} L34 34`} />
          <path d={`M18 ${34 + j()} L18 37 M30 ${34 + j()} L30 37`} />
          {/* a bid arrow up */}
          <path d={`M40 ${30 - j()} L46 ${16 - j()} M42.6 20.4 L46 16 L46.6 21.4`} />
        </g>
      );
    case "checklist": // the rules
      return (
        <g>
          <rect x="8" y="4" width="30" height="34" rx="2.5" fill="none" />
          {[12, 20, 28].map((y, i) => (
            <g key={y}>
              <path d={`M12 ${y - j()} L15 ${y + 2 - j()} L20 ${y - 3 + j()}`} />
              <path d={`M25 ${y + j()} L34 ${y + j()}`} />
              <circle cx="16" cy={y} r="0.8" fill={i === 1 ? "currentColor" : "none"} stroke="none" />
            </g>
          ))}
        </g>
      );
    case "receipt": // the answer / a bill
      return (
        <g>
          <path d={`M12 4 L36 4 L36 ${34 - 4} L32 32 L28 36 L24 32 L20 36 L16 32 L12 34 Z`} fill="none" />
          <path d={`M17 ${14 + j()} L31 ${14 + j()}`} />
          <path d={`M17 ${20 + j()} L31 ${20 + j()}`} />
          <path d={`M17 ${26 + j()} L27 ${26 + j()}`} />
          <circle cx="30" cy="26" r="0.9" fill="currentColor" stroke="none" />
        </g>
      );
    case "code": // order management
      return (
        <g>
          <rect x="5" y="7" width="44" height="28" rx="3" fill="none" />
          <path d={`M12 ${18 + j()} L17 23 L12 ${28 + j()}`} />
          <path d={`M22 ${16 + j()} L30 ${16 + j()}`} />
          <path d={`M36 ${18 + j()} L41 23 L36 ${28 + j()}`} />
        </g>
      );
    case "gauge": // risk engine
      return (
        <g>
          <circle cx="22" cy="22" r="14" fill="none" />
          <path d={`M14 ${28 + j()} L18 ${22 + j()} L22 ${25 + j()} L27 ${14 + j()}`} />
          <path d={`M22 ${8 + j()} L22 5 M8 22 L5 22 M36 22 L39 22`} />
        </g>
      );
    case "coins": // market makers / liquidity
      return (
        <g>
          <ellipse cx="16" cy="28" rx="10" ry="4" fill="none" />
          <path d={`M6 ${28 + j()} L6 ${20 - j()} M26 ${28 + j()} L26 ${20 - j()}`} />
          <path d={`M6 ${20 - j()} C 6 ${15 + j()}, 26 ${15 + j()}, 26 ${20 - j()}`} />
          <ellipse cx="36" cy="34" rx="8" ry="3.4" fill="none" />
          <path d={`M28 ${34 + j()} L28 ${27 - j()} M44 ${34 + j()} L44 ${27 - j()}`} />
          <path d={`M28 ${27 - j()} C 28 ${23 + j()}, 44 ${23 + j()}, 44 ${27 - j()}`} />
        </g>
      );
    case "traders": // people
      return (
        <g>
          <circle cx="14" cy="12" r="5" fill="none" />
          <path d={`M6 ${34 + j()} C 6 ${24 + j()}, 22 ${24 + j()}, 22 ${34 + j()}`} />
          <circle cx="38" cy="12" r="5" fill="none" />
          <path d={`M30 ${34 + j()} C 30 ${24 + j()}, 46 ${24 + j()}, 46 ${34 + j()}`} />
        </g>
      );
    default:
      return null;
  }
}

type DoodleKind =
  | "browser"
  | "gateway"
  | "gavel"
  | "checklist"
  | "receipt"
  | "code"
  | "gauge"
  | "coins"
  | "traders";

/** Step label → its little sketch. Falls back to nothing for unknown labels. */
function doodleFor(label: string): DoodleKind | null {
  const l = label.toLowerCase();
  if (l.includes("app") || l.includes("key") || l.includes("caller")) return "browser";
  if (l.includes("gateway") || l.includes("gate")) return "gateway";
  if (l.includes("auction") || l.includes("bid")) return "gavel";
  if (l.includes("rule")) return "checklist";
  if (l.includes("answer") || l.includes("bill") || l.includes("cap") || l.includes("receipt")) return "receipt";
  if (l.includes("order") || l.includes("oms")) return "code";
  if (l.includes("risk") || l.includes("margin") || l.includes("engine")) return "gauge";
  if (l.includes("market maker") || l.includes("liquidity") || l.includes("provider")) return "coins";
  if (l.includes("trader") || l.includes("people")) return "traders";
  return null;
}

/**
 * "What I built", drawn by hand on the page: wobbly ink boxes with a small
 * sketch inside each one, joined by inked arrows. The flow runs down the page
 * when its column is narrow and across when there is room, decided by the
 * container rather than the viewport.
 */
export function BuildFlow({ built, color, also }: { built: NonNullable<Chapter["built"]>; color: string; also?: boolean }) {
  return (
    <div className="build-flow">
      <p className="font-marker text-[20px] leading-tight">{also ? "Also built" : "What I built"}</p>
      <p className="font-hand mt-0.5 text-[16px] opacity-80">{built.title}</p>
      <div className="build-flow-track mt-3">
        {built.flow.map((node, i) => {
          const kind = doodleFor(node.label);
          return (
            <Fragment key={node.label}>
              {i > 0 && <InkLink horizontal={false} seed={i * 13 + 3} />}
              <motion.div
                className="hand-box build-node group/bnode min-w-0 px-3 py-2 text-center [&>.hand-fill]:bg-[#fff6c9]/40"
                style={{ rotate: `${((i * 53) % 7) - 3}deg`, ["--ink" as string]: color }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.08 }}
              >
                <HandFrame seed={i * 7 + 1} />
                <span className="hand-fill" aria-hidden />
                <div className="relative flex items-center justify-center gap-2.5">
                  {/* the little sketch, in job-accent ink */}
                  {kind && (
                    <svg viewBox="0 0 52 40" className="h-9 w-12 shrink-0 text-[--ink] [&_*]:[stroke-width:1.7] [&_*]:[stroke-linecap:round] [&_*]:[stroke-linejoin:round] [&_path]:stroke-current [&_path]:fill-none [&_rect]:stroke-current [&_rect]:fill-none [&_circle]:stroke-current [&_circle]:fill-none [&_ellipse]:stroke-current [&_ellipse]:fill-none">
                      <Doodle kind={kind} seed={i * 11 + 5} />
                    </svg>
                  )}
                  <span className="min-w-0 text-left">
                    <p className="font-hand text-[15px] font-bold leading-tight">{node.label}</p>
                    {node.note && <p className="font-hand text-[13px] leading-tight opacity-70">{node.note}</p>}
                  </span>
                  {/* step number, circled by hand */}
                  <span className="ml-auto hidden shrink-0 sm:block">
                    <svg viewBox="0 0 24 24" className="size-5 text-[#2a1f14]/70">
                      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.4" strokeDasharray="56" strokeDashoffset="0" transform={`rotate(${(i * 23) % 30 - 15} 12 12)`} />
                      <text x="12" y="15.5" textAnchor="middle" fontSize="10" fill="currentColor" className="font-hand font-bold">{i + 1}</text>
                    </svg>
                  </span>
                </div>
              </motion.div>
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
