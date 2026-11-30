"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Tape } from "./paper-bits";

/**
 * Modal shell shared by every in-room panel: one sheet of notebook paper,
 * lightly rotated, taped to the screen, with a red pushpin for a close
 * button. This is the canonical in-room modal — dark/terminal surfaces
 * wrap their own paper sheet inside it (see ComputerOS).
 */
export function PanelShell({
  title,
  eyebrow,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  eyebrow?: string;
  onClose: () => void;
  children: ReactNode;
  /** kept for callers' convenience; ignored — every panel is paper now */
  tone?: string;
  wide?: boolean;
}) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeBtn.current?.focus();
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-end justify-center p-3 sm:items-center sm:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      // drop pointer events immediately so a closing backdrop can't eat clicks
      exit={{ opacity: 0, pointerEvents: "none" }}
      transition={{ duration: 0.18 }}
    >
      <div className="absolute inset-0 bg-[#140d06]/50" onClick={onClose} />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="nb-page relative -rotate-[0.35deg] pb-2"
        initial={{ y: 24, scale: 0.98, rotate: -1.2 }}
        animate={{ y: 0, scale: 1, rotate: -0.35 }}
        exit={{ y: 16, scale: 0.98, transition: { duration: 0.16 } }}
        transition={{ type: "spring", stiffness: 420, damping: 34 }}
      >
        <Tape className="-top-2.5 left-8 rotate-[-6deg]" />
        <Tape className="-top-2 right-10 rotate-[5deg]" />
        <header className="flex items-start justify-between gap-4 px-6 pb-2 pt-5 sm:px-7">
          <div className="min-w-0 pl-4">
            {eyebrow && <p className="font-hand-sc text-[12.5px]">{eyebrow}</p>}
            <h2 className="font-marker mt-0.5 text-[24px] leading-tight text-[#2a1f14] sm:text-[28px]">{title}</h2>
          </div>
          <button
            ref={closeBtn}
            onClick={onClose}
            aria-label="Close (Esc)"
            className="group relative -mr-2 -mt-3 size-11 shrink-0 rotate-[12deg] transition-transform duration-150 hover:-translate-y-0.5 hover:rotate-[8deg] active:translate-y-0.5 active:rotate-[15deg]"
          >
            {/* shadow the pin casts on the paper */}
            <span className="absolute bottom-0 left-1/2 h-2 w-8 -translate-x-1/2 rounded-full bg-[#5a3410]/25 blur-[2px] transition-all group-hover:opacity-70" aria-hidden />
            {/* the pin itself */}
            <svg viewBox="0 0 48 76" className="absolute inset-0 m-auto size-full" aria-hidden>
              <defs>
                <linearGradient id="pin-shell-head" x1="10" y1="2" x2="38" y2="26" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#ff6b5e" />
                  <stop offset="0.45" stopColor="#e5261d" />
                  <stop offset="1" stopColor="#a80f0c" />
                </linearGradient>
                <linearGradient id="pin-shell-barrel" x1="18" y1="20" x2="30" y2="52" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#f0413a" />
                  <stop offset="1" stopColor="#8f100d" />
                </linearGradient>
                <linearGradient id="pin-shell-coil" x1="10" y1="46" x2="40" y2="62" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#e5261d" />
                  <stop offset="0.55" stopColor="#b01310" />
                  <stop offset="1" stopColor="#7c0c0a" />
                </linearGradient>
              </defs>
              <ellipse cx="24" cy="66" rx="3.4" ry="9" fill="url(#pin-shell-coil)" />
              <path d="M20 52 L28 52 L26.5 68 L21.5 68 Z" fill="url(#pin-shell-coil)" />
              <ellipse cx="24" cy="18" rx="16" ry="15" fill="url(#pin-shell-head)" />
              <ellipse cx="18" cy="12" rx="6" ry="4.4" fill="#ff938a" opacity="0.75" />
              <circle cx="24" cy="20" r="2.2" fill="#7c0c0a" opacity="0.55" />
              <path d="M21 32 L27 32 L26 54 L22 54 Z" fill="url(#pin-shell-barrel)" />
            </svg>
          </button>
        </header>
        <div className="max-h-[76vh] overflow-y-auto px-6 pb-5 sm:px-7">{children}</div>
      </motion.div>
    </motion.div>
  );
}
