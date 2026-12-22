import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { loadImages } from "../lib/loadImages";
import { LogCanvas, type IntroState } from "./LogCanvas";
import { Nav } from "./Nav";
import styles from "./Hero.module.css";

const BARE_LOG_URL = "https://assets.uberdesigner.ai/easylog/log-bare.webp";
const MOSS_LOG_URL = "https://assets.uberdesigner.ai/easylog/log-moss.webp";

const LINE_1 = "Isaac Chong";
const LINE_2 = "notes & work.";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

interface LoadedLogs {
  bare: ImageBitmap | null;
  moss: ImageBitmap | null;
}

export function Hero() {
  const [logs, setLogs] = useState<LoadedLogs>({ bare: null, moss: null });

  const heroRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const line1Ref = useRef<HTMLSpanElement>(null);
  const line2Ref = useRef<HTMLSpanElement>(null);
  const leadRef = useRef<HTMLParagraphElement>(null);
  const actionParaRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const bottomBarRef = useRef<HTMLElement>(null);

  const introRef = useRef<IntroState>({
    zoom: 1,
    pixel: 0,
  });

  useEffect(() => {
    const prefersReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    introRef.current.zoom = 1;
    introRef.current.pixel = 0;

    const controller = new AbortController();
    let cancelled = false;
    let loadedBitmaps: ImageBitmap[] = [];

    const ctx = gsap.context(() => {
      const targets = [
        navRef.current,
        line1Ref.current,
        line2Ref.current,
        leadRef.current,
        actionParaRef.current,
        ctaRef.current,
        bottomBarRef.current,
      ].filter((el): el is HTMLElement => el !== null);

      if (prefersReduced) {
        gsap.set(targets, { opacity: 1 });
      } else {
        gsap.fromTo(
          targets,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.22,
            ease: "power2.out",
          },
        );
      }
    }, heroRef);

    const imagesPromise = loadImages(
      [BARE_LOG_URL, MOSS_LOG_URL],
      undefined,
      controller.signal,
    ).catch((err: unknown) => {
      if (cancelled || controller.signal.aborted) {
        return null;
      }
      console.error("Failed to load log images:", err);
      return null;
    });

    void imagesPromise.then((bitmaps) => {
      if (cancelled) {
        if (bitmaps) {
          for (const bmp of bitmaps) bmp.close();
        }
        return;
      }

      if (bitmaps && bitmaps.length === 2) {
        loadedBitmaps = bitmaps;
        setLogs({ bare: bitmaps[0], moss: bitmaps[1] });
      } else {
        setLogs({ bare: null, moss: null });
      }
    });

    return () => {
      cancelled = true;
      controller.abort();
      ctx.revert();
      setLogs({ bare: null, moss: null });
      for (const bmp of loadedBitmaps) {
        bmp.close();
      }
      loadedBitmaps = [];
    };
  }, []);

  return (
    <section id="home" ref={heroRef} className={styles.hero}>
      <LogCanvas bare={logs.bare} moss={logs.moss} introRef={introRef} />

      <Nav ref={navRef} />

      <div className={styles.topGroup}>
        <h1 className={styles.headline} aria-label="Isaac Chong — notes & work.">
          <span ref={line1Ref} className={styles.lineSerif} aria-hidden="true">
            {Array.from(LINE_1).map((char, index) => (
              <span key={index} className={styles.char}>
                {char}
              </span>
            ))}
          </span>
          <span ref={line2Ref} className={styles.lineSans} aria-hidden="true">
            {Array.from(LINE_2).map((char, index) => (
              <span key={index} className={styles.char}>
                {char}
              </span>
            ))}
          </span>
        </h1>

        <p ref={leadRef} className={`${styles.bodyCopy} ${styles.lead}`}>
          Personal research, financial essays, and projects spanning economics,
          business, and AI.
        </p>
      </div>

      <div className={styles.actionBlock}>
        <p ref={actionParaRef} className={`${styles.bodyCopy} ${styles.actionPara}`}>
          Exploring financial markets, applied AI, and sustainability — from
          Green Horizons to original research.
        </p>
        <a ref={ctaRef} href="#projects" className={styles.cta}>
          Explore my work
        </a>
      </div>

      <footer ref={bottomBarRef} className={styles.bottomBar}>
        <a href="#about" className={styles.scrollCue}>
          <span className={styles.arrowCircle} aria-hidden="true">
            ↓
          </span>
          <span className={styles.smallText}>Scroll down for more</span>
        </a>
        <a
          href="https://instagram.com/5g15isaac"
          target="_blank"
          rel="noopener noreferrer"
          className={`${styles.smallText} ${styles.handle}`}
        >
          @5g15isaac
        </a>
      </footer>
    </section>
  );
}
