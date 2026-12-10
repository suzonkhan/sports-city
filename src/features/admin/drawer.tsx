"use client";

import { X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

/** Slide-over drawer adapted from gym-app, using ABG tokens and reduced-motion support. */
export function AdminDrawer({
  open,
  onClose,
  title,
  subtitle,
  badge,
  ariaLabel,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  ariaLabel?: string;
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            aria-hidden="true"
            className="fixed inset-0 z-50 bg-stage-deep/45 backdrop-blur-[2px]"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.25 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel ?? title}
            className="fixed top-2 right-2 bottom-2 z-[51] flex w-[440px] max-w-[calc(100vw-16px)] flex-col rounded-xl border border-admin-line/80 bg-admin-surface text-admin-ink shadow-admin-pop"
            initial={reduced ? false : { x: 48, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={reduced ? undefined : { x: 48, opacity: 0 }}
            transition={
              reduced
                ? { duration: 0 }
                : { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
            }
          >
            <div className="flex items-start justify-between gap-3 border-b border-admin-line/70 px-5 pt-4 pb-3">
              <div className="min-w-0">
                {badge && <div className="mb-1.5">{badge}</div>}
                <h2 className="text-xl font-semibold tracking-tight text-balance">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-0.5 text-xs text-pretty text-admin-muted">
                    {subtitle}
                  </p>
                )}
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="grid size-8 shrink-0 place-items-center rounded-lg border border-admin-line bg-admin-surface text-admin-ink transition duration-200 hover:bg-admin-surface-2 active:scale-[0.98]"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <div className="scroll-thin flex-1 overflow-y-auto px-5 pt-4 pb-5">
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
