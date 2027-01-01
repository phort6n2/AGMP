"use client";

import { useEffect, useRef, type FocusEvent, type ReactNode } from "react";
import { revealContactLink } from "./contact-focus";
import styles from "./contact-focus.module.css";

export function ContactFocus({ children }: { children: ReactNode }) {
  const frame = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (frame.current !== undefined) cancelAnimationFrame(frame.current);
    };
  }, []);

  function handleFocus(event: FocusEvent<HTMLDivElement>) {
    if (frame.current !== undefined) {
      cancelAnimationFrame(frame.current);
      frame.current = undefined;
    }

    const link = event.target;
    if (!(link instanceof HTMLAnchorElement) || !link.matches(":focus-visible")) return;

    // Sequential keyboard navigation can scroll after dispatching focus.
    frame.current = requestAnimationFrame(() => {
      frame.current = undefined;
      revealContactLink(link);
    });
  }

  return (
    <div className={styles.boundary} onFocusCapture={handleFocus}>
      {children}
    </div>
  );
}
