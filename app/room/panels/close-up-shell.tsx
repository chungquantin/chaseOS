"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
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
              className="grid size-9 shrink-0 place-items-center rounded-full border border-[#2a1f14]/35 bg-[#fff2b3]/70 text-[#2a1f14] shadow-[inset_0_-2px_0_rgba(90,55,25,0.25),0_2px_6px_rgba(60,35,10,0.35)] transition hover:bg-[#ffc27d]/80 sm:size-10"
            >
              <X size={17} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </header>
      <div className="relative z-10 min-h-0 flex-1 overflow-y-auto px-4 pb-8 pt-4 sm:px-8">{children}</div>
    </motion.div>
  );
}
