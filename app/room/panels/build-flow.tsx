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
 * A short wobbly ink stroke drawn as SVG, used between flow boxes. Vertical in
 * the narrow column, a lazy rightward swoop when the flow runs across. The
 * stroke has a wobble via a slight path curve and a rounded, slightly thicker
 * marker-style cap.
 */
function InkLink({ horizontal }: { horizontal: boolean }) {
  return (
    <span className={`flow-link relative shrink-0 ${horizontal ? "flow-link--h" : ""}`} aria-hidden>
      <svg viewBox="0 0 24 40" className="flow-link-svg" preserveAspectRatio="none">
        {/* wobbly stroke — two passes so it looks double-inked */}
        <path
          className="flow-link-path"
          d={horizontal ? "M1 20 C 6 17, 11 23, 16 19 S 21 21, 22.5 20" : "M12 1 C 9 6, 15 11, 11 16 S 13 21, 12 22.5"}
        />
        <path
          className="flow-link-path flow-link-path--2"
          style={{ animationDelay: "0.8s" }}
          d={horizontal ? "M1 20 C 6 17, 11 23, 16 19 S 21 21, 22.5 20" : "M12 1 C 9 6, 15 11, 11 16 S 13 21, 12 22.5"}
        />
        {/* hand arrowhead */}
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
            {i > 0 && <InkLink horizontal={false} />}
            <motion.div
              className="hand-box build-node min-w-0 px-2.5 py-1.5 text-center"
              style={{
                rotate: `${((i * 53) % 7) - 3}deg`,
                background: "rgba(255, 246, 201, 0.45)",
                ["--ink" as string]: color,
              }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.08 }}
            >
              <p className="font-hand text-[15px] font-bold leading-tight">{node.label}</p>
              {node.note && <p className="font-hand mt-0.5 text-[13px] leading-tight opacity-70">{node.note}</p>}
            </motion.div>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
