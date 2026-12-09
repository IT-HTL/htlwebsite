import { useLayoutEffect, type RefObject } from "react";

const ENTER_RATIO = 0.18;

/** Entrance and exit for grouped blocks. Hidden states start only after this runs. */
export function useGroupedReveal(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;

    const groups = [...root.querySelectorAll<HTMLElement>("[data-reveal]")];
    if (groups.length === 0) return;

    const shown = new WeakMap<HTMLElement, boolean>();
    const entered = new WeakSet<HTMLElement>();

    const paint = (el: HTMLElement, visible: boolean) => {
      if (!visible && el.contains(document.activeElement)) return;
      if (!visible && (!entered.has(el) || el.hasAttribute("data-reveal-once"))) return;
      if (shown.get(el) === visible) return;
      shown.set(el, visible);
      if (visible) entered.add(el);
      el.classList.toggle("is-in", visible);
      el.classList.toggle("is-out", !visible);
    };

    const onFocusIn = (event: Event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const group = target.closest("[data-reveal]");
      if (group instanceof HTMLElement && root.contains(group)) paint(group, true);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target;
          if (!(el instanceof HTMLElement)) continue;
          if (entry.intersectionRatio >= ENTER_RATIO) paint(el, true);
          else if (!entry.isIntersecting) paint(el, false);
        }
      },
      { threshold: [0, ENTER_RATIO] },
    );

    root.addEventListener("focusin", onFocusIn);
    root.classList.add("ml-reveal-ready");
    const viewH = window.innerHeight || document.documentElement.clientHeight;
    for (const el of groups) {
      const rect = el.getBoundingClientRect();
      const visibleH = Math.min(rect.bottom, viewH) - Math.max(rect.top, 0);
      const ratio = rect.height > 0 ? Math.max(0, visibleH) / rect.height : 0;
      if (ratio >= ENTER_RATIO) paint(el, true);
      observer.observe(el);
    }

    const onMotionChange = () => {
      if (!motion.matches) return;
      observer.disconnect();
      root.classList.remove("ml-reveal-ready");
      for (const el of groups) el.classList.remove("is-in", "is-out");
    };
    motion.addEventListener("change", onMotionChange);

    return () => {
      observer.disconnect();
      root.removeEventListener("focusin", onFocusIn);
      motion.removeEventListener("change", onMotionChange);
      root.classList.remove("ml-reveal-ready");
      for (const el of groups) el.classList.remove("is-in", "is-out");
    };
  }, [ref]);
}
