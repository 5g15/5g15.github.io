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

const INITIAL_ZOOM = 2.6;
const INITIAL_PIXEL_LOG2 = 6;
const PRELOAD_PROGRESS_CAP = 0.9;
const PRELOAD_FOLLOW_DURATION = 0.4;

const COUNTER_FINISH_DURATION = 0.8;
const ZOOM_DURATION = 0.9;
const PIXEL_DURATION = 1.0;
const COUNTER_FADE_START = 0.85;
const COUNTER_FADE_DURATION = 0.4;

const NAV_REVEAL_START = 1.0;
const NAV_REVEAL_DURATION = 0.5;
const HEADLINE_REVEAL_START = 1.3;
const HEADLINE_CHAR_DURATION = 0.8;
const HEADLINE_CHAR_STAGGER = 0.035;
const LEAD_REVEAL_START = 2.1;
const BOTTOM_BAR_REVEAL_START = 2.5;
const ACTION_PARA_REVEAL_START = 2.7;
const CTA_REVEAL_START = 2.85;
const COPY_REVEAL_DURATION = 0.6;

const REDUCED_REVEAL_DURATION = 0.4;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

interface LoadedLogs {
  bare: ImageBitmap | null;
  moss: ImageBitmap | null;
}

function formatCounter(value: number): string {
  return String(Math.round(value * 100)).padStart(2, "0");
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
  const counterRef = useRef<HTMLParagraphElement>(null);
  const counterNumberRef = useRef<HTMLSpanElement>(null);

  const introRef = useRef<IntroState>({
    zoom: INITIAL_ZOOM,
    pixel: INITIAL_PIXEL_LOG2,
  });

  useEffect(() => {
    const prefersReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    introRef.current.zoom = prefersReduced ? 1 : INITIAL_ZOOM;
    introRef.current.pixel = prefersReduced ? 0 : INITIAL_PIXEL_LOG2;

    const controller = new AbortController();
    let cancelled = false;
    let loadedBitmaps: ImageBitmap[] = [];

    const progressObj = { value: 0 };
    const updateCounter = () => {
      if (counterNumberRef.current) {
        counterNumberRef.current.textContent = formatCounter(progressObj.value);
      }
    };
    updateCounter();

    let quickProgress: ((value: number) => gsap.core.Tween) | null = null;

    const ctx = gsap.context(() => {
      if (!prefersReduced) {
        quickProgress = gsap.quickTo(progressObj, "value", {
          duration: PRELOAD_FOLLOW_DURATION,
          ease: "power1.out",
          onUpdate: updateCounter,
        });
      }
    }, heroRef);

    const fontsPromise = Promise.all([
      document.fonts.load('500 1em "Newsreader Variable"'),
      document.fonts.load('italic 400 1em "Newsreader Variable"'),
      document.fonts.load('400 1em "Instrument Sans"'),
      document.fonts.load('500 1em "Instrument Sans"'),
    ]).catch((err) => {
      if (!cancelled) {
        console.error("Failed to load fonts:", err);
      }
    });

    const imagesPromise = loadImages(
      [BARE_LOG_URL, MOSS_LOG_URL],
      (p) => {
        if (!cancelled && quickProgress) {
          quickProgress(p * PRELOAD_PROGRESS_CAP);
        }
      },
      controller.signal,
    ).catch((err: unknown) => {
      if (cancelled || controller.signal.aborted) {
        return null;
      }
      console.error("Failed to load log images:", err);
      return null;
    });

    void Promise.all([imagesPromise, fontsPromise]).then(([bitmaps]) => {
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

      const line1Chars = line1Ref.current
        ? Array.from(line1Ref.current.children)
        : [];
      const line2Chars = line2Ref.current
        ? Array.from(line2Ref.current.children)
        : [];
      const navEl = navRef.current;
      const leadEl = leadRef.current;
      const bottomBarEl = bottomBarRef.current;
      const actionParaEl = actionParaRef.current;
      const ctaEl = ctaRef.current;
      const counterEl = counterRef.current;

      ctx.add(() => {
        if (prefersReduced) {
          const targets = [
            navEl,
            ...line1Chars,
            ...line2Chars,
            leadEl,
            bottomBarEl,
            actionParaEl,
            ctaEl,
          ].filter((el): el is Element => el !== null);

          gsap.to(targets, {
            opacity: 1,
            duration: REDUCED_REVEAL_DURATION,
            ease: "power1.out",
          });
          return;
        }

        gsap.killTweensOf(progressObj);

        const tl = gsap.timeline();

        tl.to(
          progressObj,
          {
            value: 1,
            duration: COUNTER_FINISH_DURATION,
            ease: "power1.out",
            onUpdate: updateCounter,
          },
          0,
        );

        tl.to(
          introRef.current,
          {
            zoom: 1,
            duration: ZOOM_DURATION,
            ease: "expo.out",
          },
          0,
        );

        tl.to(
          introRef.current,
          {
            pixel: 0,
            duration: PIXEL_DURATION,
            ease: "none",
          },
          0,
        );

        if (counterEl) {
          tl.to(
            counterEl,
            {
              opacity: 0,
              duration: COUNTER_FADE_DURATION,
              ease: "power1.in",
            },
            COUNTER_FADE_START,
          );
        }

        if (navEl) {
          tl.fromTo(
            navEl,
            { opacity: 0, filter: "blur(8px)" },
            {
              opacity: 1,
              filter: "blur(0px)",
              duration: NAV_REVEAL_DURATION,
              ease: "power2.out",
              clearProps: "filter",
            },
            NAV_REVEAL_START,
          );
        }

        if (line1Chars.length > 0) {
          tl.fromTo(
            line1Chars,
            { opacity: 0, filter: "blur(18px)", xPercent: -30 },
            {
              opacity: 1,
              filter: "blur(0px)",
              xPercent: 0,
              duration: HEADLINE_CHAR_DURATION,
              ease: "power2.out",
              stagger: HEADLINE_CHAR_STAGGER,
              clearProps: "filter,transform",
            },
            HEADLINE_REVEAL_START,
          );
        }

        if (line2Chars.length > 0) {
          tl.fromTo(
            line2Chars,
            { opacity: 0, filter: "blur(18px)", xPercent: -30 },
            {
              opacity: 1,
              filter: "blur(0px)",
              xPercent: 0,
              duration: HEADLINE_CHAR_DURATION,
              ease: "power2.out",
              stagger: HEADLINE_CHAR_STAGGER,
              clearProps: "filter,transform",
            },
            HEADLINE_REVEAL_START,
          );
        }

        if (leadEl) {
          tl.fromTo(
            leadEl,
            { opacity: 0, filter: "blur(10px)" },
            {
              opacity: 1,
              filter: "blur(0px)",
              duration: COPY_REVEAL_DURATION,
              ease: "power2.out",
              clearProps: "filter",
            },
            LEAD_REVEAL_START,
          );
        }

        if (bottomBarEl) {
          tl.fromTo(
            bottomBarEl,
            { opacity: 0, filter: "blur(10px)" },
            {
              opacity: 1,
              filter: "blur(0px)",
              duration: COPY_REVEAL_DURATION,
              ease: "power2.out",
              clearProps: "filter",
            },
            BOTTOM_BAR_REVEAL_START,
          );
        }

        if (actionParaEl) {
          tl.fromTo(
            actionParaEl,
            { opacity: 0, filter: "blur(10px)" },
            {
              opacity: 1,
              filter: "blur(0px)",
              duration: COPY_REVEAL_DURATION,
              ease: "power2.out",
              clearProps: "filter",
            },
            ACTION_PARA_REVEAL_START,
          );
        }

        if (ctaEl) {
          tl.fromTo(
            ctaEl,
            { opacity: 0, filter: "blur(10px)" },
            {
              opacity: 1,
              filter: "blur(0px)",
              duration: COPY_REVEAL_DURATION,
              ease: "power2.out",
              clearProps: "filter",
            },
            CTA_REVEAL_START,
          );
        }
      });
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

      <p ref={counterRef} className={styles.counter} aria-live="polite">
        <span ref={counterNumberRef}>00</span>
        <span className={styles.counterPercent}>%</span>
      </p>
    </section>
  );
}
