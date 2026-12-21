import { useEffect, useRef, useState } from "react";
import styles from "./Cursor.module.css";

const FOLLOW_REMAINING_PER_FRAME = 0.7;
const REFERENCE_FRAME_MS = 16.67;
const MAX_DT_MS = 100;
const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";

export function Cursor() {
  const [enabled, setEnabled] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.matchMedia(FINE_POINTER_QUERY).matches
      : false,
  );
  const discRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia(FINE_POINTER_QUERY);
    const handleChange = (e: MediaQueryListEvent) => setEnabled(e.matches);
    mq.addEventListener("change", handleChange);
    return () => mq.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const disc = discRef.current;
    if (!disc) return;

    let initialized = false;
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const handleMouseMove = (e: MouseEvent) => {
      // Hide disc when pointer sits on or past the viewport/scrollbar edge
      const maxX = document.documentElement.clientWidth - 4;
      const maxY = document.documentElement.clientHeight - 4;
      if (e.clientX <= 2 || e.clientX >= maxX || e.clientY <= 2 || e.clientY >= maxY) {
        disc.style.opacity = "0";
        return;
      }
      targetX = e.clientX;
      targetY = e.clientY;
      if (!initialized) {
        initialized = true;
        curX = targetX;
        curY = targetY;
        disc.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`;
      }
      disc.style.opacity = "1";
    };

    const handleHide = () => {
      disc.style.opacity = "0";
    };

    const handleMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        disc.style.opacity = "0";
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(Math.max(now - lastTime, 0), MAX_DT_MS);
      lastTime = now;

      if (initialized) {
        const k = 1 - Math.pow(FOLLOW_REMAINING_PER_FRAME, dt / REFERENCE_FRAME_MS);
        curX += (targetX - curX) * k;
        curY += (targetY - curY) * k;
        disc.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseout", handleMouseOut);
    window.addEventListener("blur", handleHide);
    document.documentElement.addEventListener("mouseleave", handleHide);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseout", handleMouseOut);
      window.removeEventListener("blur", handleHide);
      document.documentElement.removeEventListener("mouseleave", handleHide);
    };
  }, [enabled]);

  if (!enabled) return null;

  return <div ref={discRef} className={styles.cursor} aria-hidden="true" />;
}
