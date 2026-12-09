"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";

/** Insignia HTL + partners (`public/media/Electronics.svg`). */
const INSIGNIA_SRC = "/media/Electronics.svg";
const VISIBLE_MS = 5000;
const ENTER_MS = 1200;
const EXIT_MS = 1000;

const easOut = [0.16, 1, 0.3, 1] as const;
const easIn = [0.7, 0, 0.84, 0] as const;

type HeroPartnersInsigniaProps = {
  /** mobile: encima del kicker; desktop: junto al H1. */
  variant?: "mobile" | "desktop";
};

/**
 * Insignia temporal del hero. Entrada dramática → ~5 s → salida suave.
 */
export function HeroPartnersInsignia({
  variant = "desktop",
}: HeroPartnersInsigniaProps) {
  const reduceMotion = useReducedMotion();
  const [show, setShow] = useState(false);
  const isMobile = variant === "mobile";

  useEffect(() => {
    if (reduceMotion) return;

    const mountId = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setShow(true));
    });

    return () => window.cancelAnimationFrame(mountId);
  }, [reduceMotion]);

  useEffect(() => {
    if (reduceMotion || !show) return;

    const hideId = window.setTimeout(
      () => setShow(false),
      VISIBLE_MS + ENTER_MS,
    );

    return () => window.clearTimeout(hideId);
  }, [reduceMotion, show]);

  if (reduceMotion) return null;

  const sizeClass = isMobile
    ? "w-[min(88vw,18rem)] md:hidden"
    : "hidden w-[min(46vw,22rem)] shrink-0 md:block lg:w-[min(42vw,27rem)] xl:w-[min(38vw,30rem)]";

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          key={`hero-partners-insignia-${variant}`}
          role="presentation"
          aria-hidden
          className={`pointer-events-none relative z-20 ${sizeClass}`}
          initial={{
            opacity: 0,
            scale: 0.58,
            y: isMobile ? 36 : 48,
            x: isMobile ? 0 : 32,
            rotate: isMobile ? 0 : -4,
          }}
          animate={{
            opacity: 1,
            scale: 1,
            y: 0,
            x: 0,
            rotate: 0,
          }}
          exit={{
            opacity: 0,
            scale: 0.68,
            y: isMobile ? -28 : -36,
            x: isMobile ? 0 : 40,
            rotate: isMobile ? 0 : 3,
            transition: { duration: EXIT_MS / 1000, ease: easIn },
          }}
          transition={{
            duration: ENTER_MS / 1000,
            ease: easOut,
          }}
        >
          <div className="relative w-full">
            <motion.div
              className="absolute -inset-8 rounded-[2rem] bg-[#C41E24]/18 blur-3xl sm:-inset-10 lg:-inset-12"
              initial={{ opacity: 0, scale: 0.35 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.2, ease: easOut }}
              aria-hidden
            />
            <motion.div
              className="absolute -inset-5 rounded-xl bg-black/20 blur-xl sm:-inset-6 lg:-inset-7"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, ease: easOut, delay: 0.1 }}
              aria-hidden
            />

            <motion.div
              className="relative overflow-hidden rounded-xl border border-white/25 bg-black/28 p-2 shadow-[0_24px_56px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-[6px] sm:rounded-2xl sm:p-3 lg:p-4"
              initial={{ boxShadow: "0 0 0 rgba(196,30,36,0)" }}
              animate={{
                boxShadow: [
                  "0 0 0 rgba(196,30,36,0)",
                  "0 0 48px rgba(196,30,36,0.38)",
                  "0 0 26px rgba(196,30,36,0.18)",
                ],
              }}
              transition={{
                boxShadow: { duration: 1.5, ease: easOut, times: [0, 0.4, 1] },
              }}
            >
              <motion.div
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left bg-gradient-to-r from-transparent via-white/75 to-transparent"
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.9, delay: 0.4, ease: easOut }}
                aria-hidden
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.84, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.48, ease: easOut }}
              >
                <Image
                  src={INSIGNIA_SRC}
                  alt=""
                  width={587}
                  height={326}
                  priority
                  unoptimized
                  className="h-auto w-full object-contain"
                  sizes={
                    isMobile
                      ? "92vw"
                      : "(max-width: 1280px) 42vw, 30rem"
                  }
                />
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
