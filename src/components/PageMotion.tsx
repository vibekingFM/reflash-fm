"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, ViewTransition, type ReactNode } from "react";

/**
 * Going to another page: the old one fades, the new one comes in under the header (.page in globals.css). A link is
 * animated by React's ViewTransition, so a picture can travel along (useCarry). React leaves out the browser's Back and
 * Forward; there the page fades in by itself, unless the browser already showed a movement (a swipe on a phone).
 */
export function PageMotion({ children }: { children: ReactNode }) {
  const path = usePathname();
  const page = useRef<HTMLDivElement>(null);
  const shown = useRef(path);
  const back = useRef(false);

  useEffect(() => {
    const go = (e: PopStateEvent) => {
      back.current = e.hasUAVisualTransition === false && location.pathname !== shown.current;
    };
    window.addEventListener("popstate", go);
    return () => window.removeEventListener("popstate", go);
  }, []);

  useLayoutEffect(() => {
    shown.current = path;
    if (!back.current) return;
    back.current = false;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    page.current?.animate([{ opacity: 0, translate: still ? "0" : "0 10px" }, { opacity: 1, translate: "0" }], { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }, [path]);

  return (
    <ViewTransition key={path} enter="page" exit="page" default="none">
      <div ref={page}>{children}</div>
    </ViewTransition>
  );
}
