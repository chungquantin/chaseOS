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

/**
 * A wobbly closed rectangle drawn freehand, sized to fill its parent. The
 * wobble is baked per-instance from a seed so two boxes never match exactly.
 */
function HandFrame({ seed }: { seed: number }) {
  // deterministic pseudo-random from seed
  const r = (n: number) => {
    const x = Math.sin(seed * 99 + n * 7.3) * 10000;
    return x - Math.floor(x);
  };
  // four corners with jitter; each edge drawn with one lazy control point
  const j = 1.6;
  const tl = [r(1) * j, r(2) * j];
  const tr = [100 - r(3) * j, r(4) * j];
  const br = [100 - r(5) * j, 100 - r(6) * j * 3];
  const bl = [r(7) * j, 100 - r(8) * j * 3];
  const d = [
    `M ${tl[0]} ${tl[1]}`,
    `C ${35 + r(9) * 4} ${tl[1] - 0.6}, ${65 - r(10) * 4} ${tr[1] + 0.6}, ${tr[0]} ${tr[1]}`,
    `C ${tr[0] + 0.8} ${35 + r(11) * 5}, ${br[0] + 0.6} ${65 - r(12) * 5}, ${br[0]} ${br[1]}`,
    `C ${65 - r(13) * 5} ${br[1] + 0.6}, ${35 + r(14) * 5} ${bl[1] - 0.6}, ${bl[0]} ${bl[1]}`,
    `C ${bl[0] - 0.7} ${65 - r(15) * 5}, ${tl[0] - 0.5} ${35 + r(16) * 5}, ${tl[0]} ${tl[1]}`,
  ].join(" ");
  return (
    <svg className="hand-frame" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <path className="fp1" vectorEffect="non-scaling-stroke" d={d} />
      <path className="fp2" vectorEffect="non-scaling-stroke" style={{ transform: `translate(${(r(17) - 0.5) * 1.4}px, ${(r(18) - 0.5) * 1.4}px)` }} d={d} />
    </svg>
  );
}

/**
 * A short wobbly ink stroke drawn as SVG, used between flow boxes. Vertical in
 * the narrow column, a lazy rightward swoop when the flow runs across. The
 * stroke has a wobble via a slight path curve and a rounded, slightly thicker
 * marker-style cap.
 */
function InkLink({ horizontal, seed }: { horizontal: boolean; seed: number }) {
  const r = (n: number) => {
    const x = Math.sin(seed * 31 + n * 5.7) * 10000;
    return x - Math.floor(x);
  };
  // wobble amplitude per instance
  const w = +(r(1) * 4).toFixed(1);
  const w2 = +(r(2) * 3).toFixed(1);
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

/**
 * "What I built", drawn by hand on the page: wonky boxes joined by inked
 * arrows. The flow runs down the page when its column is narrow and across
 * when there is room, decided by the container rather than the viewport.
 */
export function BuildFlow({ built, color, also }: { built: NonNullable<Chapter["built"]>; color: string; also?: boolean }) {
  return (
    <div className="build-flow">
      <p className="font-marker text-[20px] leading-tight">{also ? "Also built" : "What I built"}</p>
      <p className="font-hand mt-0.5 text-[16px] opacity-80">{built.title}</p>
      <div className="build-flow-track mt-3">
        {built.flow.map((node, i) => (
          <Fragment key={node.label}>
            {i > 0 && <InkLink horizontal={false} seed={i * 13 + 3} />}
            <motion.div
              className="hand-box build-node min-w-0 px-2.5 py-1.5 text-center [&>.hand-fill]:bg-[#fff6c9]/45"
              style={{ rotate: `${((i * 53) % 7) - 3}deg` }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.08 }}
            >
              <HandFrame seed={i * 7 + 1} />
              <span className="hand-fill" aria-hidden />
              <p className="font-hand relative text-[15px] font-bold leading-tight">{node.label}</p>
              {node.note && <p className="font-hand relative mt-0.5 text-[13px] leading-tight opacity-70">{node.note}</p>}
            </motion.div>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
