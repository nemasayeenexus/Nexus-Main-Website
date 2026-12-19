"use client";

import { useEffect } from "react";

const MOTION_GROUPS: readonly (readonly [string, number])[] = [
  [".hero-copy > *, .hero-media > *", 65],
  ["#services > div > div:first-child > *", 65],
  ["#services article > *", 80],
  ["#our-approach h2, #our-approach li", 55],
  ["#who-we-help > div > div:first-child, #who-we-help h3", 45],
  ["#faqs h2, #faqs details", 45],
  ["#enquiry > div > div", 80],
];

export default function MotionInitializer() {
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const focusCleanups: Array<() => void> = [];
    const trackedElements = new Set<HTMLElement>();
    let scrollRafId: number | null = null;
    let scrollListenerAttached = false;

    const detachScrollListenerIfDone = () => {
      if (scrollListenerAttached && trackedElements.size === 0) {
        window.removeEventListener("scroll", scheduleSweep);
        scrollListenerAttached = false;
      }
    };

    const reveal = (target: HTMLElement) => {
      observer.unobserve(target);
      trackedElements.delete(target);
      target.classList.remove("motion-waiting");
      if (!target.contains(document.activeElement)) {
        target.classList.add("motion-enter");
      }
      detachScrollListenerIfDone();
    };

    const reachTarget = (target: HTMLElement) => {
      observer.unobserve(target);
      trackedElements.delete(target);
      target.classList.remove("motion-waiting", "motion-enter");
      detachScrollListenerIfDone();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const target = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            reveal(target);
          } else if (entry.boundingClientRect.bottom <= 0) {
            // Finish immediately when a fast scroll or anchor jump skips a reveal.
            reachTarget(target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0 }
    );

    const sweepVisibleOrPassed = () => {
      scrollRafId = null;
      if (trackedElements.size === 0) return;
      const thresholdY = window.innerHeight * 0.94;
      for (const target of Array.from(trackedElements)) {
        const bounds = target.getBoundingClientRect();
        if (bounds.bottom <= 0) {
          reachTarget(target);
        } else if (bounds.top < thresholdY) {
          reveal(target);
        }
      }
    };

    function scheduleSweep() {
      if (scrollRafId !== null || trackedElements.size === 0) return;
      scrollRafId = window.requestAnimationFrame(sweepVisibleOrPassed);
    }

    for (const [selector, step] of MOTION_GROUPS) {
      let previousParent: HTMLElement | null = null;
      let sequence = 0;

      for (const node of document.querySelectorAll<HTMLElement>(selector)) {
        if (node.parentElement !== previousParent) sequence = 0;
        previousParent = node.parentElement;
        node.style.setProperty(
          "--motion-delay",
          `${Math.min(sequence * step, 155)}ms`
        );
        sequence += 1;

        const bounds = node.getBoundingClientRect();
        if (bounds.bottom <= 0) continue;
        if (bounds.top < window.innerHeight * 0.94) {
          if (node.closest(".hero")) {
            node.classList.add("motion-enter");
          }
          continue;
        }

        node.classList.add("motion-waiting");
        trackedElements.add(node);

        const onFocusIn = () => reachTarget(node);
        node.addEventListener("focusin", onFocusIn, { once: true });
        focusCleanups.push(() => node.removeEventListener("focusin", onFocusIn));

        observer.observe(node);
      }
    }

    if (trackedElements.size > 0) {
      window.addEventListener("scroll", scheduleSweep, { passive: true });
      scrollListenerAttached = true;
    }

    window.addEventListener("hashchange", scheduleSweep);
    window.addEventListener("pageshow", scheduleSweep);
    window.addEventListener("popstate", scheduleSweep);

    return () => {
      observer.disconnect();
      if (scrollRafId !== null) {
        window.cancelAnimationFrame(scrollRafId);
      }
      if (scrollListenerAttached) {
        window.removeEventListener("scroll", scheduleSweep);
      }
      for (const cleanup of focusCleanups) {
        cleanup();
      }
      window.removeEventListener("hashchange", scheduleSweep);
      window.removeEventListener("pageshow", scheduleSweep);
      window.removeEventListener("popstate", scheduleSweep);
    };
  }, []);

  return null;
}
