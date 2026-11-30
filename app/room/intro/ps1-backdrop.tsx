"use client";

import { useEffect, useRef } from "react";

/**
 * The loading screen's backdrop: a PS1-era low-poly scene rendered to a tiny
 * canvas (320×180) and stretched over the viewport with nearest-neighbour
 * scaling. Chunky pixels, dithered sky, faceted towers, one warm window.
 * Frames are drawn on a rAF loop at ~30fps; the whole thing costs about as
 * much as a small GIF.
 */

const RW = 320;
const RH = 180;

/** Bayer 4×4 threshold for ordered dithering. */
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

type Tower = { x: number; w: number; h: number; shade: number; facet: number; roof: 0 | 1 | 2; lit: [number, number][] };

function makeSkyline(seed: number): Tower[] {
  let s = seed;
  const rnd = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  const towers: Tower[] = [];
  let x = -8;
  while (x < RW + 8) {
    const w = Math.round(14 + rnd() * 26);
    const h = Math.round(28 + rnd() * 64);
    const lit: [number, number][] = [];
    // a scatter of amber windows
    for (let wy = 0; wy < h - 8; wy += 7) {
      for (let wx = 0; wx < w - 5; wx += 6) {
        if (rnd() < 0.14) lit.push([wx + 2, wy + 3]);
      }
    }
    towers.push({
      x,
      w,
      h,
      shade: rnd(),
      facet: rnd(),
      roof: rnd() < 0.25 ? 1 : rnd() < 0.4 ? 2 : 0,
      lit,
    });
    x += w + Math.round(rnd() * 6);
  }
  return towers;
}

function drawScene(
  g: CanvasRenderingContext2D,
  t: number,
  far: Tower[],
  near: Tower[],
) {
  // ---------- sky: banded gradient with dithering between bands
  const band = (y0: number, y1: number, c0: [number, number, number], c1: [number, number, number]) => {
    for (let y = y0; y < y1; y++) {
      const k = (y - y0) / (y1 - y0);
      const r = Math.round(c0[0] + (c1[0] - c0[0]) * k);
      const gg = Math.round(c0[1] + (c1[1] - c0[1]) * k);
      const b = Math.round(c0[2] + (c1[2] - c0[2]) * k);
      // ordered dither into 5-bit-ish bands for the chunky gradient
      const th = (BAYER[y % 4][(0) % 4] + 0.5) / 16 - 0.5;
      const level = Math.round(k * 20 + th * 2) / 20;
      g.fillStyle = `rgb(${Math.round(c0[0] + (c1[0] - c0[0]) * level)},${Math.round(
        c0[1] + (c1[1] - c0[1]) * level
      )},${Math.round(c0[2] + (c1[2] - c0[2]) * level)})`;
      g.fillRect(0, y, RW, 1);
      void r; void gg; void b;
      void Math.round(r); void Math.round(gg); void Math.round(b);
    }
  };
  band(0, RH, [13, 18, 33], [43, 48, 72]);

  // ---------- stars: fixed positions, twinkle by frame
  let s = 99;
  const sr = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  for (let i = 0; i < 46; i++) {
    const sx = Math.floor(sr() * RW);
    const sy = Math.floor(sr() * 110);
    const tw = Math.sin(t * 2 + i * 1.7) * 0.5 + 0.5;
    g.fillStyle = `rgba(232,224,198,${0.18 + tw * 0.5})`;
    g.fillRect(sx, sy, 1, 1);
    if (tw > 0.85) g.fillRect(sx - 1, sy, 1, 1), g.fillRect(sx + 1, sy, 1, 1), g.fillRect(sx, sy - 1, 1, 1), g.fillRect(sx, sy + 1, 1, 1);
  }

  // ---------- moon: chunky octagon, pale
  const mx = 262, my = 34, mr = 13;
  g.fillStyle = "#e5dcc2";
  for (let a = 0; a < 8; a++) {
    const a0 = (a / 8) * Math.PI * 2 + 0.4;
    const a1 = ((a + 1) / 8) * Math.PI * 2 + 0.4;
    g.beginPath();
    g.moveTo(mx, my);
    g.lineTo(mx + Math.cos(a0) * mr, my + Math.sin(a0) * mr);
    g.lineTo(mx + Math.cos(a1) * mr, my + Math.sin(a1) * mr);
    g.closePath();
    g.fill();
  }
  g.fillStyle = "rgba(90,80,60,0.35)";
  g.fillRect(mx - 5, my + 2, 4, 3);
  g.fillRect(mx + 3, my - 4, 3, 2);

  // ---------- far skyline (dim slate, no windows)
  for (const tw of far) {
    const sway = Math.sin(t * 0.5) * 0.15;
    const x = Math.round(tw.x + sway);
    const y = RH - 44 - tw.h;
    g.fillStyle = "#232c42";
    g.fillRect(x, y, tw.w, tw.h + 44);
    // facet
    g.fillStyle = "rgba(10,14,26,0.35)";
    g.fillRect(x + Math.round(tw.w * 0.62), y, Math.ceil(tw.w * 0.38), tw.h + 44);
    if (tw.roof === 1) {
      g.fillStyle = "#232c42";
      g.fillRect(x + Math.round(tw.w * 0.3), y - 5, Math.round(tw.w * 0.4), 5);
    }
  }

  // ---------- near skyline: warmer, windows lit amber, vertex-jittered pillars
  for (const tw of near) {
    const x = Math.round(tw.x);
    const y = RH - 30 - tw.h;
    const body = tw.shade < 0.5 ? "#1d2536" : "#222b40";
    g.fillStyle = body;
    // slight wobble on the vertical edges (vertex snap feel)
    for (let yy = 0; yy < tw.h; yy += 6) {
      const j = (Math.sin(tw.x + yy + Math.floor(t * 1.5)) > 0 ? 1 : 0);
      g.fillRect(x + (yy % 12 === 0 ? j : 0), y + yy, tw.w, Math.min(6, tw.h - yy));
    }
    g.fillRect(x, y + tw.h - 6, tw.w, 6);
    g.fillStyle = "rgba(8,10,20,0.4)";
    g.fillRect(x + Math.round(tw.w * 0.66), y, Math.ceil(tw.w * 0.34), tw.h);
    // windows
    g.fillStyle = "#ffc27d";
    for (const [wx, wy] of tw.lit) {
      // some windows flicker
      const on = ((wx + wy) % 7 === 0) ? Math.sin(t * 3 + wx) > -0.3 : true;
      if (on) g.fillRect(x + wx, y + wy, 2, 3);
    }
    // rooftop clutter
    if (tw.roof === 1) {
      g.fillStyle = body;
      g.fillRect(x + Math.round(tw.w * 0.35), y - 6, 2, 6);
      g.fillRect(x + Math.round(tw.w * 0.35) - 2, y - 8, 6, 2);
    } else if (tw.roof === 2) {
      g.fillStyle = body;
      g.fillRect(x + Math.round(tw.w * 0.25), y - 4, Math.round(tw.w * 0.5), 4);
    }
  }

  // ---------- a warm-lit window at centre: the Workbench DOM sits inside it
  const cx = Math.round(RW / 2);
  const glow = 0.2 + Math.sin(t * 1.1) * 0.025;
  const grd = g.createRadialGradient(cx, 100, 6, cx, 100, 64);
  grd.addColorStop(0, `rgba(255,214,150,${glow * 2.6})`);
  grd.addColorStop(0.55, `rgba(240,160,75,${glow * 0.9})`);
  grd.addColorStop(1, "rgba(240,160,75,0)");
  g.fillStyle = grd;
  g.fillRect(cx - 60, 42, 120, 108);
  // window frame: thick dark brick border so the DOM window sits "in" the wall
  g.fillStyle = "#141b29";
  g.fillRect(cx - 34, 56, 68, 74);
  g.fillStyle = "#0d1220";
  // brick ticks around the frame
  for (let bx = -34; bx < 34; bx += 8) {
    g.fillRect(cx + bx, 54, 5, 3);
    g.fillRect(cx + bx, 129, 5, 3);
  }
  for (let by = 56; by < 130; by += 9) {
    g.fillRect(cx - 36, by, 3, 5);
    g.fillRect(cx + 33, by, 3, 5);
  }
  // soft curtain silhouettes at the window edges
  g.fillStyle = "rgba(10,14,24,0.55)";
  g.fillRect(cx - 34, 56, 7, 74);
  g.fillRect(cx + 27, 56, 7, 74);

  // ---------- foreground picket of dark rooftops (pure silhouette)
  for (const tw of far.slice(0, 6)) {
    const x = Math.round((tw.x * 2.2 + Math.sin(t * 0.3 + tw.x) * 2) % (RW + 30)) - 15;
    g.fillStyle = "#10141f";
    g.fillRect(x, RH - 14, 26, 14);
  }
  g.fillStyle = "#10141f";
  g.fillRect(0, RH - 8, RW, 8);
}

/**
 * `<PS1Backdrop />` — fills its parent with a dithered low-poly night scene.
 */
export function PS1Backdrop({ seed = 7 }: { seed?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const g = cv.getContext("2d", { alpha: false });
    if (!g) return;
    g.imageSmoothingEnabled = false;

    const far = makeSkyline(seed * 13 + 1);
    const near = makeSkyline(seed * 29 + 5);

    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      // ~30fps
      if (now - last >= 33) {
        last = now;
        drawScene(g, now / 1000, far, near);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [seed]);

  return (
    <canvas
      ref={ref}
      width={RW}
      height={RH}
      className="absolute inset-0 h-full w-full"
      style={{ imageRendering: "pixelated" }}
      aria-hidden
    />
  );
}
