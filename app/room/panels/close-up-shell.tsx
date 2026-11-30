"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Tape } from "./paper-bits";

/**
 * Overlay for close-up views (jobs table, bookshelf, project case). It stays
 * see-through in the middle so the zoomed-in 3D object remains the backdrop.
 * The header is a strip of legal-pad paper taped to the screen edge, matching
 * the panels below it.
 */
export function CloseUpShell({
  title,
  hint,
  onClose,
  children,
}: {
  title: string;
  hint?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeBtn.current?.focus();
  }, []);
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-40 flex flex-col"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, pointerEvents: "none" }}
      transition={{ duration: 0.25 }}
    >
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(20,14,10,0.15)_0%,rgba(20,14,10,0.55)_70%,rgba(20,14,10,0.75)_100%)]"
        onClick={onClose}
      />
      {/* a torn strip of legal-pad paper across the top, holding the title */}
      <header className="relative z-10 mx-auto w-full max-w-[1500px] px-4 pt-4 sm:px-8 sm:pt-5">
        <div className="nb-page -rotate-[0.15deg] px-5 py-3.5 shadow-[0_14px_34px_-18px_rgba(0,0,0,0.75)] sm:px-7 sm:py-4">
          <Tape className="-top-2.5 left-8 rotate-[-5deg] sm:left-14" />
          <Tape className="-top-2 right-8 rotate-[6deg] sm:right-16" />
          <div className="flex items-start justify-between gap-4 pl-6 sm:pl-10">
            <div className="min-w-0">
              <h2 className="font-marker text-[26px] leading-none text-[#2a1f14] sm:text-[32px]">{title}</h2>
              {hint && <p className="font-hand mt-1.5 text-[15px] leading-snug text-[#4a3520] sm:text-[17px]">{hint}</p>}
            </div>
            <button
              ref={closeBtn}
              onClick={onClose}
              aria-label="Close (Esc)"
              className="group relative -mr-1 -mt-2 size-12 shrink-0 basis-12 rotate-[14deg] transition-transform duration-150 hover:-translate-y-0.5 hover:rotate-[10deg] active:translate-y-0.5 active:rotate-[16deg] sm:size-[52px]"
            >
              {/* shadow the pin casts on the paper */}
              <span
                className="absolute bottom-0 left-1/2 h-2.5 w-9 -translate-x-1/2 rounded-full bg-[#5a3410]/30 blur-[3px] transition-all group-hover:opacity-70"
                aria-hidden
              />
              {/* the pin itself */}
              <svg viewBox="0 0 48 76" className="absolute inset-0 m-auto size-full drop-shadow-[0_3px_4px_rgba(40,20,5,0.35)]" aria-hidden>
                <defs>
                  <linearGradient id="pin-head" x1="10" y1="2" x2="38" y2="26" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#ff6b5e" />
                    <stop offset="0.45" stopColor="#e5261d" />
                    <stop offset="1" stopColor="#a80f0c" />
                  </linearGradient>
                  <linearGradient id="pin-barrel" x1="18" y1="20" x2="30" y2="52" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#f0413a" />
                    <stop offset="1" stopColor="#8f100d" />
                  </linearGradient>
                  <linearGradient id="pin-coil" x1="10" y1="46" x2="40" y2="62" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#e5261d" />
                    <stop offset="0.55" stopColor="#b01310" />
                    <stop offset="1" stopColor="#7c0c0a" />
                  </linearGradient>
                  <linearGradient id="pin-needle" x1="23" y1="60" x2="26" y2="76" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#e8edf2" />
                    <stop offset="1" stopColor="#7e8894" />
                  </linearGradient>
                </defs>
                {/* needle */}
                <path d="M22.4 56 L25.6 56 L23.4 75 Z" fill="url(#pin-needle)" />
                {/* base coil */}
                <ellipse cx="24" cy="52" rx="17" ry="9.5" fill="url(#pin-coil)" />
                <ellipse cx="24" cy="49.5" rx="17" ry="9" fill="#d31f17" />
                <ellipse cx="20" cy="47.5" rx="6.5" ry="2.4" fill="#ff8d85" opacity="0.55" />
                {/* barrel */}
                <path d="M19.5 20 L28.5 20 L30 48 L18 48 Z" fill="url(#pin-barrel)" />
                <path d="M19.5 20 L22.5 20 L21.5 48 L18 48 Z" fill="#ff6f66" opacity="0.5" />
                {/* head */}
                <ellipse cx="24" cy="13.5" rx="18" ry="11.5" fill="url(#pin-head)" />
                <ellipse cx="24" cy="11" rx="18" ry="10" fill="#e5261d" />
                <ellipse cx="17.5" cy="8" rx="7.5" ry="3.4" fill="#ffb0a8" opacity="0.75" />
              </svg>
              <span className="sr-only">Close</span>
            </button>
          </div>
        </div>
      </header>
      <div className="relative z-10 min-h-0 flex-1 overflow-y-auto px-4 pb-8 pt-4 sm:px-8">{children}</div>
    </motion.div>
  );
}
