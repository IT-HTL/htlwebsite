"use client";

import {
  useMotionValue,
  useReducedMotion,
  useSpring,
  type MotionValue,
} from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

function getScrollParent(el: HTMLElement): HTMLElement | Window {
  let parent = el.parentElement;
  while (parent) {
    const { overflowY } = getComputedStyle(parent);
    if (overflowY === "auto" || overflowY === "scroll") {
      return parent;
    }
    parent = parent.parentElement;
  }
  return window;
}

function measureProgress(target: HTMLElement, scrollRoot: HTMLElement | Window) {
  const rect = target.getBoundingClientRect();
  const viewportHeight =
    scrollRoot instanceof Window
      ? scrollRoot.innerHeight
      : scrollRoot.clientHeight;

  const scrollable = rect.height - viewportHeight;
  if (scrollable <= 0) return 1;

  return Math.min(1, Math.max(0, -rect.top / scrollable));
}

type PageScrollProgress<T extends HTMLElement> = {
  ref: (node: T | null) => void;
  progress: MotionValue<number>;
  smoothProgress: MotionValue<number>;
};

/**
 * Progreso 0→1 del elemento referenciado en el viewport (start/start → end/end).
 * Detecta el contenedor de scroll real y re-mide con ResizeObserver.
 */
export function usePageScrollProgress<
  T extends HTMLElement = HTMLDivElement,
>(): PageScrollProgress<T> {
  const reduceMotion = useReducedMotion();
  const progress = useMotionValue(0);
  const nodeRef = useRef<T | null>(null);
  const [element, setElement] = useState<T | null>(null);

  // Evita setState síncrono en el callback ref (React 19: update antes de montar).
  const ref = useCallback((node: T | null) => {
    nodeRef.current = node;
    queueMicrotask(() => {
      setElement((prev) => (prev === nodeRef.current ? prev : nodeRef.current));
    });
  }, []);

  const smoothProgress = useSpring(progress, {
    stiffness: reduceMotion ? 400 : 80,
    damping: reduceMotion ? 100 : 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    if (!element) return;

    const scrollRoot = getScrollParent(element);

    const update = () => {
      progress.set(measureProgress(element, scrollRoot));
    };

    update();

    scrollRoot.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });

    const ro = new ResizeObserver(update);
    ro.observe(element);

    return () => {
      scrollRoot.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      ro.disconnect();
    };
  }, [element, progress]);

  return { ref, progress, smoothProgress };
}
