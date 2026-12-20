import { useEffect, useState, type Ref } from "react";
import { CRAFTLINE_URL } from "../data/content";
import { safeHref } from "../lib/safeUrl";
import styles from "./Nav.module.css";

interface NavProps {
  ref?: Ref<HTMLElement>;
}

const NAV_LINKS = [
  { label: "Home", href: "#home", external: false },
  { label: "About", href: "#about", external: false },
  { label: "Projects", href: "#projects", external: false },
  { label: "Achievements", href: "#achievements", external: false },
  { label: "Essays", href: "#essays", external: false },
  { label: "Craftline ↗", href: CRAFTLINE_URL, external: true },
  { label: "Instagram", href: "https://instagram.com/5g15isaac", external: true },
] as const;

const DRAWER_LINKS = [
  { index: "00", label: "Home", href: "#home", external: false },
  { index: "01", label: "About", href: "#about", external: false },
  { index: "02", label: "Personal Projects", href: "#projects", external: false },
  { index: "03", label: "Achievements", href: "#achievements", external: false },
  { index: "04", label: "Essays and Blogs", href: "#essays", external: false },
] as const;

export function Nav({ ref }: NavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  return (
    <>
      <div
        className={scrolled ? `${styles.topScrim} ${styles.topScrimVisible}` : styles.topScrim}
        aria-hidden="true"
      />
      <header ref={ref} className={styles.nav}>
        <a href="#home" className={styles.wordmark} aria-label="Isaac Chong home">
          isaac.
        </a>

        <nav className={`${styles.pill} ${styles.glass}`} aria-label="Primary">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={safeHref(item.href)}
              className={styles.link}
              {...(item.external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          className={`${styles.menuButton} ${styles.glass}`}
          aria-expanded={menuOpen}
          aria-controls="site-menu-drawer"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? "close" : "menu"}
        </button>
      </header>

      {menuOpen && (
        <div
          id="site-menu-drawer"
          className={styles.drawerBackdrop}
          onClick={(e) => {
            if (e.target === e.currentTarget) setMenuOpen(false);
          }}
        >
          <nav
            className={`${styles.glass} ${styles.drawerPanel}`}
            aria-label="Section directory"
          >
            <div className={styles.drawerList}>
              {DRAWER_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={styles.drawerLink}
                  onClick={() => setMenuOpen(false)}
                >
                  <span className={styles.drawerIndex}>{item.index}</span>
                  <span className={styles.drawerLabel}>{item.label}</span>
                </a>
              ))}
            </div>
            <div className={styles.drawerSocials}>
              <a
                href={safeHref(CRAFTLINE_URL)}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.drawerSocialLink}
              >
                Craftline Studio ↗
              </a>
              <a
                href="https://instagram.com/5g15isaac"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.drawerSocialLink}
              >
                Instagram ↗
              </a>
              <a
                href="https://www.linkedin.com/in/isaac-chong-041755327"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.drawerSocialLink}
              >
                LinkedIn ↗
              </a>
              <a
                href="https://github.com/5g15"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.drawerSocialLink}
              >
                GitHub ↗
              </a>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
