"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import { RotateCw } from "lucide-react";
import { idCard, profile } from "app/data/profile";
import { live, type Mood } from "../store";

const SEEN_KEY = "tc-room:intro-v1";

export function hasSeenIntro() {
  try {
    return window.localStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}
export function markIntroSeen() {
  try {
    window.localStorage.setItem(SEEN_KEY, "1");
  } catch {
    /* private mode: just show it again next time */
  }
}

/* ================================================================ loading */

const STEPS = [
  "laying the floorboards",
  "stacking past jobs on the table",
  "shelving the essays",
  "bolting on climbing holds",
  "plugging in the console",
  "pouring the coffee",
];

const DOOR = {
  day: "bg-[linear-gradient(180deg,#f4ecd9,#ddcba4)]",
  night: "bg-[linear-gradient(180deg,#2c2314,#141008)]",
};

/**
 * Shown until the 3D room has drawn. Exits by swinging two doors open
 * onto the room.
 *
 * Everything that moves while we wait (the character, the bar) is a CSS
 * animation on transform/opacity. Those run on the compositor, so they keep
 * going at full frame rate even while the main thread is busy compiling the
 * 3D room. React only ticks the tiny step label.
 */
export function LoadingScreen({ ready, mood, onDone }: { ready: boolean; mood: Mood; onDone: () => void }) {
  const [step, setStep] = useState(0);
  const [opening, setOpening] = useState(false);
  const [done, setDone] = useState(false);
  const minTime = useRef(false);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => (minTime.current = true), 1400);
    const t2 = setTimeout(() => setTimedOut(true), 15000); // never trap anyone here
    const tick = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 1000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearInterval(tick);
    };
  }, []);

  useEffect(() => {
    if (!(ready || timedOut) || opening) return;
    const wait = setInterval(() => {
      if (!minTime.current) return;
      clearInterval(wait);
      setDone(true);
      setTimeout(() => setOpening(true), 350);
    }, 100);
    return () => clearInterval(wait);
  }, [ready, timedOut, opening]);

  const door = DOOR[mood];
  const dark = mood === "night";

  return (
    <div
      className={`load-root fixed inset-0 z-[60] ${dark ? "load-night" : "load-day"}`}
      aria-busy={!opening}
      aria-label="Loading the room"
    >
      {/* shared hand-drawn roughen filter: every paper cutout wobbles like scissors cut it */}
      <svg className="absolute h-0 w-0" aria-hidden>
        <defs>
          <filter id="paper-rough">
            <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      {/* two doors */}
      {[0, 1].map((side) => (
        <motion.div
          key={side}
          className={`door-card absolute inset-y-0 w-1/2 ${door} ${side ? "right-0" : "left-0"}`}
          style={{ transformOrigin: side ? "right center" : "left center" }}
          animate={opening ? { x: side ? "102%" : "-102%", rotateY: side ? -25 : 25 } : { x: 0 }}
          transition={{ duration: 0.95, ease: [0.7, 0, 0.2, 1], delay: 0.15 }}
          onAnimationComplete={() => opening && side === 1 && onDone()}
        >
          {/* seam where the doors meet */}
          <span
            className={`absolute inset-y-0 w-px ${dark ? "bg-[#c9a877]/20" : "bg-black/10"} ${side ? "left-0" : "right-0"}`}
            style={{ maskImage: "linear-gradient(to bottom, black, transparent 28%, transparent 72%, black)" }}
          />
        </motion.div>
      ))}
      {/* light through the gap as the doors part */}
      <motion.div
        className="absolute inset-y-0 left-1/2 w-24 -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(255,236,210,0.9),transparent)]"
        initial={{ opacity: 0, scaleX: 0.2 }}
        animate={opening ? { opacity: [0, 1, 0], scaleX: [0.2, 3, 8] } : { opacity: 0 }}
        transition={{ duration: 1 }}
      />

      <motion.div
        className="pointer-events-none absolute inset-0"
        animate={{ opacity: opening ? 0 : 1 }}
        transition={{ duration: 0.45, delay: opening ? 0.1 : 0 }}
      >
        <Backdrop dark={dark} />
      </motion.div>

      {/* centre: me at work + progress */}
      <motion.div
        className={`absolute inset-0 flex flex-col items-center justify-center pb-[14vh] ${dark ? "text-[#f0e6cf]" : "text-[#2a2016]"}`}
        animate={opening ? { opacity: 0, scale: 0.96 } : { opacity: 1 }}
        transition={{ duration: 0.25 }}
      >
        <Workbench dark={dark} />
        <p className="font-marker load-title mt-5 text-[26px] leading-none">Tin Chung</p>
        <div className={`relative mt-4 h-[13px] w-56 ${dark ? "opacity-90" : ""}`}>
          {/* washi tape rail */}
          <div className={`absolute inset-x-0 top-[5px] h-[3px] rounded-[1px] ${dark ? "bg-[#8a6f4a]/40" : "bg-[#6b5836]/20"}`} />
          <div className="lc-bar absolute inset-x-0 top-[3px] h-[7px] origin-left bg-[var(--lamp)]" />
          <div className={`load-tape absolute -left-2 top-0 h-[13px] w-4 ${dark ? "bg-[#e8d5a8]/25" : "bg-[#e8d5a8]/70"}`} />
          <div className={`load-tape absolute -right-2 top-0 h-[13px] w-4 ${dark ? "bg-[#e8d5a8]/25" : "bg-[#e8d5a8]/70"}`} />
          <div className={`absolute inset-0 top-[3px] h-[7px] origin-left bg-[var(--lamp)] transition-opacity duration-300 ${done ? "opacity-100" : "opacity-0"}`} />
        </div>
        <div className="font-hand relative z-10 mt-3 h-5 overflow-hidden text-[14px] font-semibold opacity-90">
          <AnimatePresence mode="wait">
            <motion.p key={done ? "done" : step} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: 0.2 }}>
              {done ? "come on in" : `${STEPS[step]}…`}
            </motion.p>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* papercraft treatment over everything: paper grain, fibers, deckle shadow */}
      <div className="load-film" aria-hidden />
    </div>
  );
}

/** mulberry32: small seeds still give well-spread values from the first draw. */
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** A tileable strip of flat-shaded towers with lit windows, as an SVG data URI.
 *  The whole strip passes through a displacement filter baked into the SVG,
 *  so the cut-paper towers get hand-wobbled edges when the image rasterizes. */
function skylineUri(seed: number, w: number, h: number, minH: number, maxH: number, body: string, lit: string, litChance: number) {
  const r = seeded(seed);
  let s = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>`;
  s += `<filter id='w' x='-4%' y='-4%' width='108%' height='108%'><feTurbulence type='fractalNoise' baseFrequency='0.035' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feDisplacementMap in='SourceGraphic' scale='3'/></filter><g filter='url(#w)'>`;
  let x = 0;
  while (x < w) {
    const bw = Math.min(w - x, Math.round(28 + r() * 70));
    const bh = Math.round(minH + r() * (maxH - minH));
    const y = h - bh;
    const roof = r();
    // body — either a plain tower, a stepped setback, or a slanted roof
    if (roof < 0.18 && bw > 50) {
      // stepped setback
      const stepIn = Math.round(bw * 0.3);
      const stepUp = Math.round(bh * 0.25);
      s += `<rect x='${x}' y='${y + stepUp}' width='${bw}' height='${bh - stepUp}' fill='${body}'/>`;
      s += `<rect x='${x + stepIn / 2}' y='${y}' width='${bw - stepIn}' height='${stepUp + 2}' fill='${body}'/>`;
    } else if (roof < 0.3 && bw > 44) {
      // slanted roof
      const slope = 14 + Math.round(r() * 10);
      s += `<polygon points='${x},${y + slope} ${x + bw},${y} ${x + bw},${h} ${x},${h}' fill='${body}'/>`;
    } else {
      s += `<rect x='${x}' y='${y}' width='${bw}' height='${bh}' fill='${body}'/>`;
    }
    // vertical shade on the right third — cheap faceted look
    s += `<rect x='${x + bw * 0.66}' y='${y}' width='${bw * 0.34}' height='${bh}' fill='#000' opacity='0.22'/>`;
    // top edge highlight
    s += `<rect x='${x}' y='${y}' width='${bw}' height='2' fill='#fff' opacity='0.1'/>`;
    // rooftop clutter: antenna, water tank or AC unit
    if (bw > 36) {
      const pick = r();
      if (pick < 0.3) {
        // antenna
        s += `<rect x='${x + bw / 2 - 1}' y='${y - 16}' width='2' height='16' fill='${body}'/>`;
        s += `<rect x='${x + bw / 2 - 4}' y='${y - 18}' width='8' height='2' fill='${body}'/>`;
      } else if (pick < 0.45) {
        // water tank
        s += `<rect x='${x + bw / 2 - 8}' y='${y - 12}' width='16' height='12' fill='${body}'/>`;
        s += `<rect x='${x + bw / 2 - 10}' y='${y - 14}' width='20' height='3' fill='${body}'/>`;
      } else if (pick < 0.6) {
        // AC unit
        s += `<rect x='${x + bw / 2 - 10}' y='${y - 6}' width='20' height='6' fill='${body}'/>`;
      }
    }
    // windows on a grid
    const cols = Math.floor((bw - 12) / 12);
    const rows = Math.min(14, Math.floor((bh - 20) / 16));
    for (let c = 0; c < cols; c++) {
      for (let k = 0; k < rows; k++) {
        if (r() < litChance) s += `<rect x='${x + 8 + c * 12}' y='${y + 14 + k * 16}' width='5' height='7' rx='1' fill='${lit}' opacity='${(0.5 + r() * 0.5).toFixed(2)}'/>`;
      }
    }
    x += bw;
  }
  s += "</g></svg>";
  return `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
}

/** Hand-placed constellations + a sparse scatter, all on warm starlight. */
function starsUri(seed: number, w: number, h: number, tint = "#fff") {
  const r = seeded(seed);
  let s = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>`;

  // sparse background scatter
  for (let i = 0; i < 90; i++) {
    const x = Math.round(r() * w);
    const y = Math.round(r() * h * 0.85);
    const z = r() < 0.15 ? 2 : 1;
    const o = (0.35 + r() * 0.45).toFixed(2);
    s += `<rect x='${x}' y='${y}' width='${z}' height='${z}' fill='${tint}' opacity='${o}'/>`;
  }

  // a handful of bright stars with a tiny 4-point glint
  const brights: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i < 9; i++) {
    const x = 60 + Math.round(r() * (w - 120));
    const y = 40 + Math.round(r() * (h * 0.6));
    const rad = 1.4 + r() * 1.2;
    brights.push({ x, y, r: rad });
    s += `<circle cx='${x}' cy='${y}' r='${rad}' fill='${tint}' opacity='0.95'/>`;
    const g = rad + 3.5;
    s += `<polygon points='${x},${y - g} ${x + 1},${y - 1} ${x + g},${y} ${x + 1},${y + 1} ${x},${y + g} ${x - 1},${y + 1} ${x - g},${y} ${x - 1},${y - 1}' fill='${tint}' opacity='0.5'/>`;
  }

  // thin lines connecting a few nearby bright stars — constellation hint
  for (let i = 0; i < brights.length - 1; i++) {
    const a = brights[i];
    const b = brights[i + 1];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d < 160) {
      s += `<line x1='${a.x}' y1='${a.y}' x2='${b.x}' y2='${b.y}' stroke='${tint}' stroke-opacity='0.12' stroke-width='1'/>`;
    }
  }

  s += "</svg>";
  return `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
}

const DIAMONDS = Array.from({ length: 11 }, (_, i) => {
  const r = seeded(40 + i * 7);
  return { left: 4 + r() * 92, size: 6 + r() * 8, dur: 9 + r() * 7, delay: -r() * 14, dx: (r() - 0.5) * 80 };
});

/**
 * Night city (or warm day city) behind the loader, in the same flat-shaded
 * low-poly style as the room. Two skyline strips drift at different speeds for
 * depth; stars twinkle, a moon floats, and glowing diamonds, like the ones you
 * can interact with in the room, rise. All of it is transform/opacity only.
 */
function Backdrop({ dark }: { dark: boolean }) {
  const art = useMemo(
    () =>
      dark
        ? {
            far: skylineUri(11, 1100, 260, 70, 190, "#332a20", "#ffd9a0", 0.12),
            near: skylineUri(23, 900, 230, 60, 170, "#120e09", "#ffbe78", 0.3),
            starsA: starsUri(5, 1000, 560, "#f5e3c2"),
            starsB: starsUri(9, 1000, 560, "#f5e3c2"),
          }
        : {
            far: skylineUri(11, 1100, 260, 70, 190, "#cfc2a4", "#fff7e6", 0.14),
            near: skylineUri(23, 900, 230, 60, 170, "#a89a7d", "#fff7e6", 0.3),
            starsA: "",
            starsB: "",
          },
    [dark],
  );

  return (
    <div className={`lb ${dark ? "lb-night" : "lb-day"}`} aria-hidden>
      <div className="lb-glow lb-glow-a" />
      <div className="lb-glow lb-glow-b" />
      {dark && (
        <>
          <div className="lb-stars lb-stars-a" style={{ backgroundImage: art.starsA }} />
          <div className="lb-stars lb-stars-b" style={{ backgroundImage: art.starsB }} />
          <span className="lb-shoot" />
          <span className="lb-shoot lb-shoot-b" />
        </>
      )}
      {!dark && (
        <>
          <span className="lb-cloud lb-cloud-a" />
          <span className="lb-cloud lb-cloud-b" />
          <span className="lb-cloud lb-cloud-c" />
        </>
      )}
      <div className="lb-orb">
        <span className="lb-orb-glow" />
        <span className="lb-orb-body" />
      </div>
      <div className="lb-sky lb-far" style={{ backgroundImage: art.far, ["--tile" as string]: "1100px" }} />
      <div className="lb-sky lb-near" style={{ backgroundImage: art.near, ["--tile" as string]: "900px" }} />
      {DIAMONDS.map((d, i) => (
        <span
          key={i}
          className="lb-diamond"
          style={{ left: `${d.left}%`, width: d.size, height: d.size, animationDuration: `${d.dur}s`, animationDelay: `${d.delay}s`, ["--dx" as string]: `${d.dx}px` }}
        />
      ))}
      <div className="lb-vignette" />
    </div>
  );
}

const CHIPS = [
  { t: "fn main()", c: "#ffc27d", x: 10, y: 86, dx: -14, delay: 0, rot: -4 },
  { t: "0x7a3f", c: "#fdf3da", x: 54, y: 58, dx: -6, delay: 1.1, rot: 3 },
  { t: "// shipping", c: "#e8d5a8", x: 198, y: 94, dx: 10, delay: 2.2, rot: -2 },
];

/**
 * The low-poly me, working at a laptop. Built from the same chunky rounded
 * blocks and palette as the 3D character (see scene/chibi.tsx), as plain DOM
 * layers so every motion is a compositor-only transform/opacity animation.
 */
function Workbench({ dark }: { dark: boolean }) {
  return (
    <div className={`lc ${dark ? "lc-night" : "lc-day"}`} aria-hidden>
      <div className="lc-floor" />

      {CHIPS.map((c, i) => (
        <span key={i} className="lc-chip load-scrap font-hand" style={{ left: c.x, top: c.y, color: c.c, animationDelay: `${c.delay}s`, ["--dx" as string]: `${c.dx}px`, ["--rot" as string]: `${c.rot}deg` }}>
          {c.t}
        </span>
      ))}

      {/* plant — felt scraps for leaves, paper pot */}
      <div className="lc-plant paper-rough">
        <span className="lc-leaf lc-leaf-a" />
        <span className="lc-leaf lc-leaf-b" />
        <span className="lc-leaf lc-leaf-c" />
        <span className="lc-pot pb" />
      </div>

      {/* character — one cut-paper figure, faceted planes like a papercraft kit */}
      <svg className="lc-body lc-svg paper-rough" viewBox="0 0 280 236" width={280} height={236} aria-hidden>
        <defs>
          <radialGradient id="lamp-glow" cx="50%" cy="58%" r="62%">
            <stop offset="0%" stopColor="rgba(255,194,125,0.5)" />
            <stop offset="68%" stopColor="rgba(255,194,125,0.14)" />
            <stop offset="100%" stopColor="rgba(255,194,125,0)" />
          </radialGradient>
        </defs>

        {/* torso: four sweater planes + amber pocket */}
        <g className="lc-torso">
          <polygon points="106,120 174,120 192,150 192,206 88,206 88,150" fill="#2b2620" />
          <polygon points="122,120 158,120 172,206 108,206" fill="#353029" />
          <polygon points="106,120 122,120 108,206 88,206 88,150" fill="#221d18" />
          <polygon points="158,120 174,120 192,150 192,206 172,206" fill="#221d18" />
          <polygon points="112,182 168,182 164,204 116,204" fill="#e8b06c" />
          <polygon points="112,182 140,182 140,204 116,204" fill="#f0be7f" />
        </g>

        {/* collar under the chin */}
        <polygon points="118,110 162,110 166,128 114,128" fill="#191511" />

        {/* left arm: two sleeve planes, cuff, paper-ball hand — tucked close */}
        <g className="lc-arm-l">
          <polygon points="88,128 102,128 97,168 86,166" fill="#35302a" />
          <polygon points="88,128 94,127 94,166 86,166" fill="#221d18" />
          <polygon points="86,164 99,166 99,175 86,173" fill="#1d1813" />
          <polygon points="98,182 97,191 90,196 83,193 80,186 83,179 90,176 96,178" fill="#f0c79a" />
          <polygon points="97,191 90,196 93,185 98,182" fill="#d8a87c" opacity="0.4" />
        </g>

        {/* right arm: mirror of the left */}
        <g className="lc-arm-r">
          <polygon points="178,128 192,128 194,166 183,168" fill="#35302a" />
          <polygon points="186,128 192,127 194,166 186,166" fill="#221d18" />
          <polygon points="181,166 194,164 194,173 181,175" fill="#1d1813" />
          <polygon points="182,182 183,191 190,196 197,193 200,186 197,179 190,176 184,178" fill="#f0c79a" />
          <polygon points="183,191 190,196 187,185 182,182" fill="#d8a87c" opacity="0.4" />
        </g>

        {/* head: a faceted paper ball with scissor-cut hair */}
        <g className="lc-head">
          <polygon points="114,28 166,28 184,50 188,76 176,102 156,114 124,114 104,102 92,76 96,50" fill="#f0c79a" />
          <polygon points="114,28 96,50 92,76 104,102 124,114 120,70" fill="#d8a87c" opacity="0.35" />
          <polygon points="166,28 184,50 188,76 176,102 156,114 160,70" fill="#f7d9b6" opacity="0.5" />
          <ellipse className="lc-spill" cx="140" cy="84" rx="54" ry="50" fill="url(#lamp-glow)" />
          {/* hair: cap, sheen plane, side locks, fringe chunk */}
          <polygon points="112,26 168,26 186,50 188,62 152,52 116,56 92,62 94,50" fill="#241c11" />
          <polygon points="130,24 158,24 180,46 186,56 156,40" fill="#322719" />
          <polygon points="92,60 102,56 100,102 92,88" fill="#1d150c" />
          <polygon points="188,60 178,56 180,102 188,88" fill="#1d150c" />
          <polygon points="124,44 158,42 164,56 138,62 118,54" fill="#2e2418" />
          {/* round paper glasses */}
          <circle cx="119" cy="78" r="15" fill="rgba(255,255,255,0.35)" stroke="#241c11" strokeWidth="3.5" />
          <circle cx="161" cy="78" r="15" fill="rgba(255,255,255,0.35)" stroke="#241c11" strokeWidth="3.5" />
          <path d="M134 76 h12" stroke="#241c11" strokeWidth="3.5" />
          <path d="M104 76 L96 72 M176 76 L186 72" stroke="#241c11" strokeWidth="3" strokeLinecap="round" />
          {/* eyes read and blink */}
          <g className="lc-eye">
            <ellipse className="lc-pupil" cx="119" cy="80" rx="4.5" ry="7" fill="#241c11" />
            <ellipse className="lc-pupil" cx="161" cy="80" rx="4.5" ry="7" fill="#241c11" />
            <circle cx="117" cy="77" r="1.7" fill="#fdf6e6" />
            <circle cx="159" cy="77" r="1.7" fill="#fdf6e6" />
          </g>
          {/* cheeks + smile */}
          <polygon points="104,94 110,90 116,94 110,98" fill="#f09a83" opacity="0.8" />
          <polygon points="164,94 170,90 176,94 170,98" fill="#f09a83" opacity="0.8" />
          <path d="M131 95 Q140 104 149 95" fill="none" stroke="#b05840" strokeWidth="3" strokeLinecap="round" />
        </g>
      </svg>

      {/* desk — a strip of card stock, hand-cut */}
      <span className="lc-desk pb paper-rough" />
      <span className="lc-desk-front pb paper-rough" />

      {/* mug */}
      <div className="lc-mug-wrap paper-rough">
        <span className="lc-steam" />
        <span className="lc-steam lc-steam-b" />
        <span className="lc-mug pb" />
      </div>

      {/* laptop, seen from behind */}
      <div className="lc-laptop">
        <span className="lc-lid pb">
          <i className="lc-rim" />
          <i className="lc-logo" />
        </span>
        <span className="lc-base pb" />
      </div>
    </div>
  );
}

/* ================================================================ ID card */

/**
 * A spiral-bound engineer's notebook, open to one page. Graph paper, a strip
 * of punch holes down the left, a handwritten page header on the right, and
 * a short, first-person paragraph that does the identity. No bullets, no
 * numbers, no sales words.
 */
function CardFront() {
  return (
    <div className="nb-page">
      <NotebookChrome />
      {/* portrait: one column, name row on top, ink below; landscape: two columns
          with the avatar column down the left ruled margin */}
      {/* mobile: the face scrolls and reserves a sticker-sized clearance at the
          bottom (the stamp lives outside this element); landscape: static columns */}
      <div className="nb-front relative flex h-full flex-col gap-2 py-4 pl-10 pr-5 max-[640px]:overflow-y-auto max-[640px]:pb-[180px] sm:flex-row sm:gap-0 sm:gap-5 sm:overflow-visible sm:pl-16 sm:pr-6 sm:py-5">
        {/* avatar + name column */}
        <div className="flex w-full shrink-0 flex-row items-center justify-between gap-3 sm:w-[34%] sm:flex-col sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <img
              src={idCard.avatar}
              alt={idCard.name}
              className="hidden size-14 rounded-xl border border-black/10 bg-[#f3eee4] object-cover shadow-sm sm:block"
            />
            <div>
              <p className="font-marker text-[20px] leading-none sm:text-[24px]">{idCard.name}</p>
              <p className="font-hand-sc mt-1 text-[12px] uppercase">@{profile.handle}</p>
            </div>
          </div>
          <div className="font-hand-sc text-right text-[11px] uppercase sm:text-left sm:text-[12px]">
            <p>Software Engineer</p>
            <p className="mt-0.5">Ho Chi Minh · Remote</p>
          </div>
        </div>

        {/* body column */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-baseline justify-between">
            <h2 className="font-marker text-[24px] leading-none sm:text-[32px]">About me</h2>
            <span className="font-hand-sc text-[12px] uppercase opacity-70">00 / front</span>
          </header>
          <p className="font-hand mt-3 text-[15px] leading-[21px] sm:mt-4 sm:text-[18px] sm:leading-[22px]">
            I like understanding things at the level most people skip. Compilers under query
            languages, state machines under blockchains, kernels under databases. When I like
            something, I write my own version of it.
          </p>
          <p className="font-hand mt-3 text-[15px] leading-[21px] sm:mt-4 sm:text-[18px] sm:leading-[22px]">
            That's how I've ended up where I am: writing Rust close to the machine, for data
            systems, blockchains and agents.
          </p>
          <p className="font-hand mt-auto flex items-center justify-end gap-1 pt-2 text-[14px] opacity-80 sm:pt-0 sm:text-[16px]">
            <span>→</span> chungquantin.com
          </p>
        </div>
      </div>
    </div>
  );
}

function CardBack() {
  return (
    <div className="nb-page">
      <NotebookChrome />
      <div className="nb-back relative flex h-full flex-col gap-2 py-4 pl-10 pr-5 max-[640px]:overflow-visible sm:gap-3 sm:overflow-visible sm:pl-14 sm:pr-6 sm:py-5">
        <header className="flex items-baseline justify-between">
          <h2 className="font-marker text-[22px] leading-none sm:text-[30px]">About this site</h2>
          <span className="font-hand-sc text-[12px] uppercase opacity-70">01 / back</span>
        </header>

        <p className="font-hand mt-1 text-[14px] leading-[1.5] sm:mt-2 sm:text-[17px] sm:leading-[1.55]">
          This isn't a portfolio, it's a room.
        </p>
        <p className="font-hand text-[14px] leading-[1.5] opacity-90 sm:text-[17px] sm:leading-[1.55]">
          I grew up in Ho Chi Minh — the city outside — so I built one. The scooters,
          the roofs, the lit windows at night: those are the streets I know.
        </p>
        <p className="font-hand text-[14px] leading-[1.5] opacity-90 sm:text-[17px] sm:leading-[1.55]">
          The room is mine too. The bookshelf holds essays I wrote. The glass case
          holds projects I shipped. The desk is where you'll find my past jobs,
          spread out on paper.
        </p>
        <p className="font-hand text-[14px] leading-[1.5] opacity-90 sm:text-[17px] sm:leading-[1.55]">
          Walk around. Tap the floor to move, or press E on anything that glows.
        </p>

        <div className="font-hand mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-2 text-[14px] opacity-70 sm:pt-0 sm:text-[16px]">
          <div className="-ml-1 flex items-center">
            <a
              href={profile.links.linkedin}
              target="_blank"
              rel="noreferrer"
              className="nb-link inline-block rounded-md px-2 py-1"
            >
              LinkedIn
            </a>
            <a
              href={profile.links.github}
              target="_blank"
              rel="noreferrer"
              className="nb-link inline-block rounded-md px-2 py-1"
            >
              GitHub
            </a>
            <a
              href={profile.links.x}
              target="_blank"
              rel="noreferrer"
              className="nb-link inline-block rounded-md px-2 py-1"
              aria-label="Twitter / X"
            >
              Twitter
            </a>
          </div>
          <span>→ chungquantin.com</span>
        </div>
      </div>
    </div>
  );
}

/** Punch holes + red margin line + the graph-paper background. */
function NotebookChrome() {
  return (
    <>
      <div className="nb-grid" aria-hidden />
      <div className="nb-margin" aria-hidden />
      <div className="nb-holes" aria-hidden>
        {Array.from({ length: 7 }).map((_, i) => (
          <span key={i} />
        ))}
      </div>
    </>
  );
}

/**
 * A lanyard ID that drops in and swings, tilts gently toward the pointer,
 * flips to show the back, and shrinks into the HUD badge on "Enter the room".
 *
 * The sway is a soft spring on a long transform-origin above the viewport,
 * so the card feels like it's hanging from a cord without any physics loop.
 */
/**
 * A tiny two-pivot pendulum sim for the lanyard.
 *
 *   anchor (top of the strap, fixed off-screen)
 *       │
 *       └──── strap, pivots around the anchor, angle θ₁
 *             │
 *             └── clip / card, pivots around the clip, angle θ₂
 *
 * Both pivots have their own moment of inertia, gravity restoring torque, and
 * viscous damping. The cursor applies a small horizontal nudge to the anchor,
 * as if someone's finger were pushing the top of the strap sideways. On every
 * frame we integrate forward and expose the two angles as MotionValues so the
 * DOM can rotate accordingly.
 */
function usePendulumLanyard() {
  const strapDeg = useMotionValue(0);
  const cardDeg = useMotionValue(0);

  const state = useRef({
    strapAngle: 0, // radians
    strapVel: 0,
    cardAngle: 0,
    cardVel: 0,
    cursor: 0, // -1 to 1 across the viewport
  });

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = state.current;

      // Strap: a long, light rod. Restoring torque pulls θ₁ back to the
      // cursor-biased rest angle; damping is low so it swings freely.
      // ~5deg max lean under cursor (half of before), so it's calmer and
      // readable while the cursor is still moving around.
      const strapRest = s.cursor * 0.09;
      const strapK = 60; // much stiffer → faster return, smaller amplitude
      const strapD = 4.5; // more damping → settles in one swing, not three
      const strapAcc = -strapK * (s.strapAngle - strapRest) - strapD * s.strapVel;
      s.strapVel += strapAcc * dt;
      s.strapAngle += s.strapVel * dt;

      // Card: hangs under the clip. Its restoring torque follows the strap's
      // tip, with a lag — that's the overshoot/settle that sells the "mass."
      const cardK = 55;
      const cardD = 5;
      // Lighter coupling so the paper doesn't whip around.
      const inertial = -strapAcc * 0.35;
      const cardAcc = -cardK * (s.cardAngle - s.strapAngle) - cardD * s.cardVel + inertial;
      s.cardVel += cardAcc * dt;
      s.cardAngle += s.cardVel * dt;

      strapDeg.set((s.strapAngle * 180) / Math.PI);
      cardDeg.set((s.cardAngle * 180) / Math.PI);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [cardDeg, strapDeg]);

  return {
    strapDeg,
    cardDeg,
    setCursor(x: number) {
      state.current.cursor = x;
    },
    /** Called on mount or re-entry to add energy to the system. */
    nudge(strength = 0.3) {
      state.current.strapVel += strength;
    },
  };
}

export function IdCard({ onEnter }: { onEnter: () => void }) {
  const [flipped, setFlipped] = useState(false);
  const pendulum = usePendulumLanyard();
  // Paper rotates by the *difference* between the paper's angle and the
  // strap's, so it shares the strap's swing and only adds its own lag.
  const paperHinge = useTransform<number, number>(
    [pendulum.cardDeg, pendulum.strapDeg],
    ([cardA, strapA]) => (cardA ?? 0) - (strapA ?? 0),
  );
  // local pointer over the card drives a smaller 3D tilt (parallax, separate from sway)
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 20 });
  const sry = useSpring(ry, { stiffness: 200, damping: 20 });
  const gx = useMotionValue(50);
  const sheen = useMotionTemplate`linear-gradient(105deg, transparent ${gx}%, rgba(255,194,125,0.35) calc(${gx}% + 8%), transparent calc(${gx}% + 16%))`;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === "Escape") onEnter();
    };
    const onMove = (e: PointerEvent) => {
      pendulum.setCursor((e.clientX / window.innerWidth) * 2 - 1);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointermove", onMove);
    // calmer entry nudge
    pendulum.nudge(-0.15);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointermove", onMove);
    };
  }, [onEnter, pendulum]);

  return (
    <motion.div
      className="fixed inset-0 z-[55] flex flex-col items-center justify-center overflow-hidden px-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
      role="dialog"
      aria-label={`${idCard.name}, ${idCard.title}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.35),rgba(0,0,0,0.7))]" />

      {/* V-shaped lanyard. The whole rig rotates as one unit around the
          wearer's neck above the viewport (strapDeg). The paper then adds a
          second small rotation relative to the strap, which is the lag you
          see when the lanyard stops moving. */}
      <motion.div
        className="relative flex flex-col items-center"
        initial={{ y: "-110vh", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ y: { type: "spring", stiffness: 90, damping: 14 }, opacity: { duration: 0.2 } }}
        style={{ transformOrigin: "50% -60vh", rotate: pendulum.strapDeg }}
      >
        {/* two straps diverging upward from the clip */}
        <div className="absolute bottom-full h-[60vh] w-[180px]" aria-hidden>
          <div
            className="lanyard-strap absolute bottom-0 left-0 h-full w-7 origin-bottom"
            style={{ transform: "translateX(68px) rotate(-7deg)", transformOrigin: "50% 100%" }}
          >
            <p
              className="lanyard-text absolute bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap"
              style={{ writingMode: "vertical-rl" }}
            >
              CHUNGQUANTIN · CHUNGQUANTIN
            </p>
          </div>
          <div
            className="lanyard-strap absolute bottom-0 right-0 h-full w-7 origin-bottom"
            style={{ transform: "translateX(-68px) rotate(7deg)", transformOrigin: "50% 100%" }}
          >
            <p
              className="lanyard-text absolute bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap"
              style={{ writingMode: "vertical-rl" }}
            >
              CHUNGQUANTIN · CHUNGQUANTIN
            </p>
          </div>
        </div>

        {/* paper hinge: a small extra rotation at the clip. This is the
            "lag" of a real lanyard — the paper keeps swinging after the
            straps have stopped. */}
        <motion.div
          className="relative flex flex-col items-center"
          style={{ transformOrigin: "50% 10px", rotate: paperHinge }}
        >
          <div className="lanyard-clip relative z-10 -mb-3" aria-hidden>
            <span className="clip-arm" />
            <span className="clip-bite" />
            <span className="clip-spring" />
          </div>

          <motion.div
            layoutId="idcard"
            className="nb-idcard relative"
            style={{ perspective: 1400 }}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              const lx = (e.clientX - r.left) / r.width;
              const ly = (e.clientY - r.top) / r.height;
              ry.set((lx - 0.5) * 6);
              rx.set(-(ly - 0.5) * 4);
              gx.set(lx * 100 - 20);
            }}
            onPointerLeave={() => {
              rx.set(0);
              ry.set(0);
            }}
          >
            <motion.div
              className="relative h-full w-full"
              style={{ rotateX: srx, rotateY: sry, transformStyle: "preserve-3d" }}
            >
              <motion.div
                className="absolute inset-0"
                style={{ transformStyle: "preserve-3d" }}
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{ type: "spring", stiffness: 160, damping: 20 }}
              >
                <div
                  className="absolute inset-0 overflow-visible"
                  style={{ backfaceVisibility: "hidden", pointerEvents: flipped ? "none" : "auto", zIndex: flipped ? 0 : 1 }}
                >
                  <div className="absolute inset-0 overflow-hidden rounded-[10px]">
                    <CardFront />
                  </div>
                  <motion.div className="pointer-events-none absolute inset-0" style={{ background: sheen }} />
                </div>
                <div
                  className="absolute inset-0 overflow-visible rounded-[10px]"
                  style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)", pointerEvents: flipped ? "auto" : "none", zIndex: flipped ? 1 : 0 }}
                >
                  <CardBack />
                </div>
              </motion.div>

              {/* the big stamp: a 2D layer OUTSIDE the 3D face stack, so compositor
                  layers can't clip it. It hangs over the card's bottom-left corner
                  and fades out while the card flips. */}
              <motion.div
                className="pointer-events-none absolute bottom-[-26px] left-[-26px] sm:hidden"
                animate={{ opacity: flipped ? 0 : 1 }}
                transition={{ duration: 0.2 }}
                style={{ zIndex: 5 }}
              >
                <span className="block size-[142px] rotate-[-7deg]">
                  <span className="sticker-flat block h-full w-full">
                    <img src={idCard.avatar} alt="" />
                  </span>
                </span>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>

      <motion.div
        className="relative mt-6 flex items-center gap-2"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
      >
        <button
          onClick={() => setFlipped((f) => !f)}
          className="glass glass-btn px-4 py-2 text-[14px]"
        >
          <RotateCw size={14} /> {flipped ? "Show the front" : "Flip the card"}
        </button>
        <button
          onClick={onEnter}
          autoFocus
          className="lamp-btn px-5 py-2 text-[14px]"
        >
          Enter the room
        </button>
      </motion.div>
    </motion.div>
  );
}

/** The ID card, shrunk into the HUD. Click to bring it back. */
export function HudBadge({ onOpen }: { onOpen: () => void }) {
  return (
    <motion.button
      layoutId="idcard"
      onClick={onOpen}
      aria-label={`Show ${idCard.name}'s ID card`}
      className="glass load-scrap relative flex items-center gap-3 rounded-[14px] p-1.5 text-left sm:pr-4"
      transition={{ type: "spring", stiffness: 260, damping: 28 }}
    >
      <span className="sticker relative mt-0.5 -rotate-3">
        <img src={idCard.avatar} alt="" className="size-11 rounded-[12px] object-cover" />
      </span>
      <span className="load-tape absolute -top-1.5 left-7 h-3 w-10 bg-[#d9c191]/60" aria-hidden />
      <span className="hidden sm:block">
        <span className="font-marker block text-[16px] leading-tight">{idCard.name}</span>
        <span className="font-hand mt-0.5 block max-w-[240px] text-[13px] font-semibold leading-[1.45]">
          I build blockchain infrastructure — and write about it.
        </span>
      </span>
    </motion.button>
  );
}

/* ================================================================ guide */

type CoachStep = { title: string; body: string; cta?: string };

/**
 * Three-step first-visit guide. Step 1 completes itself once the visitor
 * actually moves the character.
 */
export function Coach({ onFinish, onGoToJobs }: { onFinish: () => void; onGoToJobs: () => void }) {
  const [i, setI] = useState(0);
  const [touch, setTouch] = useState(false);
  useEffect(() => {
    setTouch(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  const steps: CoachStep[] = [
    {
      title: "Walk around",
      body: touch ? "Tap anywhere on the floor to walk there." : "Use WASD or the arrow keys — or click anywhere on the floor.",
    },
    { title: "Explore", body: "The small glowing diamonds mark things you can use. Walk up to one and press E, or tap it." },
    { title: "Start with my work", body: "Every job I’ve had is on the table in the middle of the room.", cta: "Take me there" },
  ];

  // step 1: wait for real movement
  useEffect(() => {
    if (i !== 0) return;
    const start = { ...live.player };
    const id = setInterval(() => {
      if (Math.hypot(live.player.x - start.x, live.player.z - start.z) > 0.8) setI(1);
    }, 200);
    return () => clearInterval(id);
  }, [i]);

  const s = steps[i];
  return (
    <motion.div
      className="glass pointer-events-auto w-[min(420px,calc(100vw-32px))] rounded-[22px] p-4"
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
    >
      <div className="flex items-center justify-between">
        <div className="flex gap-1.5">
          {steps.map((_, k) => (
            <span key={k} className={`h-1.5 rounded-full transition-all ${k === i ? "w-5 bg-[var(--lamp)]" : "w-1.5 bg-current opacity-25"}`} />
          ))}
        </div>
        <button onClick={onFinish} className="glass-btn px-2 py-0.5 text-[12px]">
          Skip tour
        </button>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.18 }}>
          <p className="font-display mt-3 text-[19px] leading-tight">{s.title}</p>
          {i === 0 && !touch ? (
            <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[14px] leading-6 opacity-80">
              <span className="flex gap-0.5">
                {["W", "A", "S", "D"].map((k) => (
                  <span key={k} className="keycap">{k}</span>
                ))}
              </span>
              or the arrow keys, or click anywhere on the floor.
            </p>
          ) : (
            <p className="mt-1.5 text-[14px] leading-6 opacity-80">{s.body}</p>
          )}
        </motion.div>
      </AnimatePresence>
      <div className="mt-3 flex justify-end gap-2">
        {s.cta ? (
          <button
            onClick={() => {
              onGoToJobs();
              onFinish();
            }}
            className="lamp-btn px-4 py-1.5 text-[13px]"
          >
            {s.cta}
          </button>
        ) : (
          <button onClick={() => setI((k) => k + 1)} className="glass-btn px-4 py-1.5 text-[13px]" style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.14)" }}>
            Next
          </button>
        )}
      </div>
    </motion.div>
  );
}
