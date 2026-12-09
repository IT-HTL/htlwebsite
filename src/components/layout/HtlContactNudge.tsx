"use client";

/**
 * Aviso de contacto en la esquina superior derecha.
 * Entra tras unos segundos en la misma página HTL.
 */

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { useLanguage } from "@/contexts/language-context";
import type { ContactInterestKey } from "@/data/contact-content";
import {
  htlContactContext,
  htlContactPrompt,
} from "@/lib/htl-contact-topic";

type Props = {
  hidden?: boolean;
  /** Veces que el formulario se cerró en esta página. Cada cierre reprograma el aviso. */
  formCloses?: number;
  onOpen: (topic: string, interest: ContactInterestKey) => void;
};

const DISMISS_PREFIX = "htl-contact-nudge:";
const FIRST_REVEAL_MS = 4000;
const REPEAT_REVEAL_MS = 9000;

function Delay({
  ms,
  skipKey,
  onFire,
}: {
  ms: number;
  skipKey: string | null;
  onFire: () => void;
}) {
  useEffect(() => {
    if (skipKey && window.sessionStorage.getItem(skipKey) === "1") return;
    const timer = window.setTimeout(onFire, ms);
    return () => window.clearTimeout(timer);
  }, [ms, onFire, skipKey]);
  return null;
}

function titleTopic(fallback: string): string {
  if (typeof document === "undefined") return fallback;
  const raw = document.title.split("|")[0]?.trim() ?? "";
  if (raw.length < 3 || raw.length > 72) return fallback;
  return raw;
}

export function HtlContactNudge({ hidden, formCloses = 0, onOpen }: Props) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const context = htlContactContext(pathname, L);
  const baseTopic = context?.topic ?? "";
  const interest = context?.interest ?? "other";
  const refineFromTitle = context?.refineFromTitle ?? false;
  const topic = refineFromTitle ? titleTopic(baseTopic) : baseTopic;
  const scheduleId = `${pathname ?? ""}:${formCloses}:${topic}`;
  const [shownId, setShownId] = useState<string | null>(null);
  const [closedId, setClosedId] = useState<string | null>(null);
  const delay = formCloses === 0 ? FIRST_REVEAL_MS : REPEAT_REVEAL_MS;
  const dismissed = closedId === scheduleId;
  const visible = shownId === scheduleId && !hidden && !dismissed && !!topic;
  const skipKey = formCloses === 0 ? `${DISMISS_PREFIX}${pathname ?? ""}` : null;

  const show = useCallback(() => {
    setShownId(scheduleId);
  }, [scheduleId]);

  const dismiss = () => {
    if (pathname) window.sessionStorage.setItem(`${DISMISS_PREFIX}${pathname}`, "1");
    setClosedId(scheduleId);
  };

  const open = () => {
    onOpen(topic, interest);
  };

  const prompt = topic ? htlContactPrompt(topic, L) : "";
  const closeLabel = L === "es" ? "Cerrar aviso" : "Dismiss notice";

  return (
    <>
      {baseTopic && !hidden && !dismissed ? (
        <Delay key={scheduleId} ms={delay} skipKey={skipKey} onFire={show} />
      ) : null}
    <AnimatePresence>
      {visible && prompt ? (
        <motion.div
          key={pathname ?? "nudge"}
          role="status"
          className="htl-contact-nudge fixed right-[max(0.75rem,env(safe-area-inset-right,0px))] top-[calc(env(safe-area-inset-top,0px)+var(--site-header-offset)+0.75rem)] z-[45] w-[min(20rem,calc(100vw-1.5rem))]"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 72, scale: 0.96 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 36, scale: 0.98 }}
          transition={
            reduceMotion
              ? { duration: 0.2 }
              : { type: "spring", stiffness: 280, damping: 26, mass: 0.85 }
          }
        >
          <div className="htl-nudge-shell shadow-[0_18px_40px_rgba(0,0,0,0.22)]">
            <div className="relative z-[1] flex items-stretch overflow-hidden rounded-[1.05rem] bg-graphite">
              <button
                type="button"
                onClick={open}
                className="flex min-w-0 flex-1 items-center gap-3 px-3.5 py-3 text-left transition-colors duration-200 hover:bg-onSurface/6"
              >
                <BrandLogo className="h-10 w-auto max-w-[5.5rem] shrink-0 object-contain object-left" />
                <span className="min-w-0 text-[13px] font-semibold leading-snug text-heading">
                  {prompt}
                </span>
              </button>
              <button
                type="button"
                onClick={dismiss}
                aria-label={closeLabel}
                className="inline-flex w-10 shrink-0 items-center justify-center text-steel transition-colors duration-200 hover:text-heading"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
    </>
  );
}
