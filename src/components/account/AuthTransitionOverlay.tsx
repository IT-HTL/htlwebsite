/**
 * Overlay de transición de sesión (login / logout) con el loader robótico HTL.
 */

"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import { BlogAdminRoboticsLoader } from "@/components/admin/BlogAdminRoboticsLoader";
import { useAuth } from "@/contexts/auth-context";

export function AuthTransitionOverlay() {
  const reduceMotion = useReducedMotion();
  const { authTransition } = useAuth();

  return (
    <AnimatePresence>
      {authTransition ? (
        <motion.div
          key="auth-transition"
          role="alertdialog"
          aria-modal="true"
          aria-busy="true"
          aria-label={authTransition.message}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-void/92 px-4 backdrop-blur-md"
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: reduceMotion ? 0.12 : 0.28 }}
        >
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(var(--accent-rgb)/0.14),transparent_60%)]"
            aria-hidden
          />
          <BlogAdminRoboticsLoader
            message={authTransition.message}
            submessage={authTransition.submessage}
            className="relative z-10 py-10"
          />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
