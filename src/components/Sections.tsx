import { useEffect, useRef, useState, type ReactNode } from "react";
import { Code2, FlaskConical, Sprout } from "lucide-react";
import {
  ACHIEVEMENTS,
  CRAFTLINE_URL,
  ESSAYS,
  ESSAY_FILTERS,
  PROJECTS,
  RAFFLES_SUBJECTS,
  SOCIAL_LINKS,
  type EssayBlock,
  type EssayFilter,
  type EssayItem,
  type ProjectMedia,
  type ProjectTheme,
} from "../data/content";
import { safeHref } from "../lib/safeUrl";
import { ProjectCardFrame } from "./ProjectCardFrame";
import styles from "./Sections.module.css";

function renderProjectBadgeIcon(theme: ProjectTheme) {
  switch (theme) {
    case "botanical":
      return <Sprout size={14} strokeWidth={1.75} aria-hidden="true" />;
    case "science":
      return <FlaskConical size={14} strokeWidth={1.75} aria-hidden="true" />;
    case "studio":
      return <Code2 size={14} strokeWidth={1.75} aria-hidden="true" />;
    default:
      return null;
  }
}

function renderScientificNames(text: string) {
  const parts = text.split(/(Peperomia pellucida)/g);
  return parts.map((part, i) =>
    part === "Peperomia pellucida" ? <em key={i}>{part}</em> : part,
  );
}

/** Lightweight safe inline formatter for **bold**, *italic*, and `code` tokens inside essay prose. */
function renderInlineFormatting(text: string): ReactNode[] {
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const segments = text.split(pattern);
  return segments.map((segment, i) => {
    if (segment.startsWith("**") && segment.endsWith("**")) {
      return <strong key={i}>{segment.slice(2, -2)}</strong>;
    }
    if (segment.startsWith("*") && segment.endsWith("*")) {
      return <em key={i}>{segment.slice(1, -1)}</em>;
    }
    if (segment.startsWith("`") && segment.endsWith("`")) {
      return (
        <code key={i} className={styles.inlineCode}>
          {segment.slice(1, -1)}
        </code>
      );
    }
    return segment;
  });
}

function renderEssayBlock(block: EssayBlock, index: number): ReactNode {
  switch (block.type) {
    case "heading":
      return (
        <h3 key={`h-${index}`} className={styles.essaySubHeading}>
          {block.text}
        </h3>
      );
    case "paragraph":
      return (
        <p key={`p-${index}`} className={styles.modalParagraph}>
          {renderInlineFormatting(block.text)}
        </p>
      );
    case "quote":
      return (
        <figure key={`q-${index}`} className={styles.quoteFigure}>
          <blockquote className={styles.pullQuote}>
            “{renderInlineFormatting(block.text)}”
          </blockquote>
          {block.attribution && (
            <figcaption className={styles.quoteAttribution}>
              — {block.attribution}
            </figcaption>
          )}
        </figure>
      );
    case "table":
      return (
        <figure key={`t-${index}`} className={styles.tableFigure}>
          <figcaption className={styles.tableCaption}>{block.caption}</figcaption>
          <div className={styles.tableScroll}>
            <table className={styles.essayTable}>
              <thead>
                <tr>
                  {block.headers.map((header, hi) => (
                    <th key={hi} scope="col">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) =>
                      ci === 0 ? (
                        <th key={ci} scope="row">
                          {cell}
                        </th>
                      ) : (
                        <td key={ci}>{cell}</td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {block.note && <p className={styles.tableNote}>{block.note}</p>}
        </figure>
      );
    case "equation":
      return (
        <figure key={`eq-${index}`} className={styles.equationBox}>
          <code className={styles.equationFormula}>{block.formula}</code>
          <figcaption className={styles.equationCaption}>
            {block.caption}
          </figcaption>
        </figure>
      );
    case "list": {
      const ListTag = block.ordered ? "ol" : "ul";
      return (
        <ListTag
          key={`l-${index}`}
          className={
            block.ordered ? styles.essayOrderedList : styles.essayBulletList
          }
        >
          {block.items.map((item, ii) => (
            <li key={ii}>{renderInlineFormatting(item)}</li>
          ))}
        </ListTag>
      );
    }
  }
}

function renderProjectMedia(media: ProjectMedia) {
  const aspectClass =
    media.layout === "split"
      ? styles.projectMediaSplitBox
      : styles.projectMediaInlineBox;

  const imgEl = (
    <img
      src={media.src}
      alt={media.alt}
      width={media.width}
      height={media.height}
      loading="lazy"
      decoding="async"
      className={styles.projectMediaImg}
      onError={(e) => {
        const figure = e.currentTarget.closest("figure");
        if (figure) figure.style.display = "none";
      }}
    />
  );

  return (
    <figure className={styles.projectMediaFigure}>
      {media.href ? (
        <a
          href={safeHref(media.href)}
          target="_blank"
          rel="noopener noreferrer"
          className={`${styles.projectMediaBox} ${aspectClass} ${styles.projectMediaLink}`}
        >
          {imgEl}
        </a>
      ) : (
        <div className={`${styles.projectMediaBox} ${aspectClass}`}>{imgEl}</div>
      )}
      <figcaption className={styles.projectMediaCaption}>
        {media.caption}
      </figcaption>
    </figure>
  );
}

const CONTACT_EMAIL = "isaacchong5g15@gmail.com";

function formatSingaporeTime(date: Date): string {
  try {
    return new Intl.DateTimeFormat("en-SG", {
      timeZone: "Asia/Singapore",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
  } catch {
    return "";
  }
}

export function Sections() {
  const [activeFilter, setActiveFilter] = useState<EssayFilter>("All");
  const [selectedEssay, setSelectedEssay] = useState<EssayItem | null>(() => {
    if (typeof window === "undefined") return null;
    const match = window.location.hash.match(/^#essay\/([a-z0-9-]+)$/);
    if (!match) return null;
    return ESSAYS.find((e) => e.id === match[1]) ?? null;
  });
  const [readProgress, setReadProgress] = useState(0);
  const [sgtTime, setSgtTime] = useState<string>(() =>
    formatSingaporeTime(new Date()),
  );
  const [copiedEmail, setCopiedEmail] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const modalBackdropRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const updateClock = () => setSgtTime(formatSingaporeTime(new Date()));
    updateClock();
    const intervalId = window.setInterval(updateClock, 30_000);
    return () => {
      window.clearInterval(intervalId);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = CONTACT_EMAIL;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setCopiedEmail(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedEmail(false);
      copyTimerRef.current = null;
    }, 2000);
  };

  const openEssay = (essay: EssayItem) => {
    setSelectedEssay(essay);
    setReadProgress(0);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#essay/${essay.id}`);
    }
  };

  const closeEssay = () => {
    setSelectedEssay(null);
    setReadProgress(0);
    if (typeof window !== "undefined" && window.location.hash.startsWith("#essay/")) {
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}`,
      );
    }
  };

  const visibleEssays =
    activeFilter === "All"
      ? ESSAYS
      : ESSAYS.filter((essay) => essay.filters.includes(activeFilter));

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const nodes = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const el of nodes) el.setAttribute("data-visible", "true");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            entry.target.setAttribute("data-visible", "true");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -4% 0px" },
    );

    for (const el of nodes) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const match = window.location.hash.match(/^#essay\/([a-z0-9-]+)$/);
      if (match) {
        const found = ESSAYS.find((e) => e.id === match[1]) ?? null;
        setSelectedEssay(found);
        setReadProgress(0);
      } else {
        setSelectedEssay(null);
        setReadProgress(0);
      }
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    if (!selectedEssay) return;

    if (modalBackdropRef.current) {
      modalBackdropRef.current.scrollTop = 0;
    }
    setReadProgress(0);

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeEssay();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedEssay]);

  const handleModalScroll = () => {
    const el = modalBackdropRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setReadProgress(0);
      return;
    }
    const pct = Math.min(100, Math.max(0, (el.scrollTop / maxScroll) * 100));
    setReadProgress(pct);
  };

  return (
    <div ref={containerRef} className={styles.sectionsShell}>
      {/* 1. About */}
      <section id="about" className={styles.section} aria-labelledby="about-heading">
        <div className={styles.sectionHeader} data-reveal>
          <span className={styles.sectionTag}>01 / Profile</span>
          <h2 id="about-heading" className={styles.sectionTitle}>
            <span className={styles.titleNum}>1.</span>{" "}
            <span className={styles.titleSerif}>About</span>
          </h2>
        </div>

        <div className={styles.aboutGrid}>
          <div className={styles.aboutLeadCol} data-reveal>
            <p className={styles.statement}>
              Year 6 student at Raffles Institution, Singapore — pairing
              first-principles quantitative science with H3 Economics, applied AI,
              and ground-up civic sustainability.
            </p>
            <p className={styles.prose}>
              I write financial essays and market structure research spanning
              economics, business, and AI, investigate sustainable environmental
              chemistry, and build neighbourhood sustainability initiatives such
              as Green Horizons in Marsiling.
            </p>
            <div className={styles.pillRow}>
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={safeHref(link.href)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${styles.glass} ${styles.socialPill}`}
                >
                  {link.label}
                  <span aria-hidden="true">↗</span>
                </a>
              ))}
            </div>
          </div>

          <div className={`${styles.glass} ${styles.academicCard}`} data-reveal>
            <div className={styles.cardTopRow}>
              <span className={styles.metaBadge}>Raffles Institution</span>
              <span className={styles.metaMuted}>Year 6 · GCE A-Levels</span>
            </div>
            <h3 className={styles.cardHeading}>Academic Foundation</h3>
            <div className={styles.subjectGrid}>
              {RAFFLES_SUBJECTS.map((item) => (
                <div key={`${item.code}-${item.subject}`} className={styles.subjectCell}>
                  <div className={styles.subjectTop}>
                    <span className={styles.subjectCode}>{item.code}</span>
                    <span className={styles.subjectName}>{item.subject}</span>
                  </div>
                  <p className={styles.subjectFocus}>{item.focus}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Personal Projects */}
      <section
        id="projects"
        className={styles.section}
        aria-labelledby="projects-heading"
      >
        <div className={styles.sectionHeader} data-reveal>
          <span className={styles.sectionTag}>02 / Selected Work</span>
          <h2 id="projects-heading" className={styles.sectionTitle}>
            <span className={styles.titleNum}>2.</span>{" "}
            <span className={styles.titleSerif}>Personal Projects</span>
          </h2>
        </div>

        <div className={styles.projectsGrid}>
          {PROJECTS.map((project) => (
            <article
              key={project.id}
              data-project-card=""
              data-theme={project.theme}
              className={`${styles.glass} ${styles.projectCard}`}
              data-reveal
            >
              <ProjectCardFrame theme={project.theme} />

              <div className={styles.projectCardContent}>
                <div className={styles.cardTopRow}>
                  <span className={styles.metaBadge}>
                    {renderProjectBadgeIcon(project.theme)}
                    <span>
                      {project.index} · {project.category}
                    </span>
                  </span>
                  <span className={styles.metaMuted}>{project.date}</span>
                </div>

                {project.media?.layout === "split" ? (
                  <div className={styles.projectSplitGrid}>
                    <div className={styles.projectSplitMain}>
                      <h3 className={styles.projectTitle}>
                        {renderScientificNames(project.title)}
                      </h3>
                      <p className={styles.projectSubtitle}>
                        {renderScientificNames(project.subtitle)}
                      </p>
                      <p className={styles.prose}>
                        {renderScientificNames(project.summary)}
                      </p>
                      <p className={styles.thesisBox}>
                        {renderScientificNames(project.thesis)}
                      </p>
                      <div className={styles.metricsRow}>
                        {project.metrics.map((metric) => (
                          <div key={metric.label} className={styles.metricCell}>
                            <span className={styles.metricLabel}>
                              {metric.label}
                            </span>
                            <span className={styles.metricValue}>
                              {metric.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                    {renderProjectMedia(project.media)}
                  </div>
                ) : (
                  <>
                    <h3 className={styles.projectTitle}>
                      {renderScientificNames(project.title)}
                    </h3>
                    <p className={styles.projectSubtitle}>
                      {renderScientificNames(project.subtitle)}
                    </p>
                    {project.media?.layout === "inline" &&
                      renderProjectMedia(project.media)}
                    <p className={styles.prose}>
                      {renderScientificNames(project.summary)}
                    </p>
                    <p className={styles.thesisBox}>
                      {renderScientificNames(project.thesis)}
                    </p>
                    <div className={styles.metricsRow}>
                      {project.metrics.map((metric) => (
                        <div key={metric.label} className={styles.metricCell}>
                          <span className={styles.metricLabel}>
                            {metric.label}
                          </span>
                          <span className={styles.metricValue}>
                            {metric.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                <div className={styles.projectFooter}>
                  <div className={styles.tagList}>
                    {project.tags.map((tag) => (
                      <span key={tag} className={styles.tagChip}>
                        {renderScientificNames(tag)}
                      </span>
                    ))}
                  </div>
                  {project.links && project.links.length > 0 && (
                    <div className={styles.linkGroup}>
                      {project.links.map((item) => (
                        <a
                          key={item.href}
                          href={safeHref(item.href)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.limeLink}
                        >
                          {item.label} ↗
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. Achievements */}
      <section
        id="achievements"
        className={styles.section}
        aria-labelledby="achievements-heading"
      >
        <div className={styles.sectionHeader} data-reveal>
          <span className={styles.sectionTag}>03 / Milestones</span>
          <h2 id="achievements-heading" className={styles.sectionTitle}>
            <span className={styles.titleNum}>3.</span>{" "}
            <span className={styles.titleSerif}>Achievements</span>
          </h2>
        </div>

        <div className={styles.achievementsList}>
          {ACHIEVEMENTS.map((item) => (
            <article
              key={item.id}
              className={`${styles.glass} ${styles.achievementRow}`}
              data-reveal
            >
              <div className={styles.achievementMeta}>
                <span className={styles.achievementBadge}>{item.badge}</span>
                <span className={styles.achievementYear}>{item.year}</span>
              </div>
              <div className={styles.achievementBody}>
                <h3 className={styles.achievementTitle}>
                  {renderScientificNames(item.title)}
                </h3>
                <p className={styles.achievementOrg}>{item.organization}</p>
                <p className={styles.prose}>
                  {renderScientificNames(item.description)}
                </p>
                {item.links && item.links.length > 0 && (
                  <div className={styles.achievementLinks}>
                    {item.links.map((link) => (
                      <a
                        key={link.href}
                        href={safeHref(link.href)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${styles.glass} ${styles.compactPill}`}
                      >
                        {link.label} <span aria-hidden="true">↗</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Essays and Blogs */}
      <section
        id="essays"
        className={styles.section}
        aria-labelledby="essays-heading"
      >
        <div className={styles.sectionHeaderRow} data-reveal>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>04 / Writing</span>
            <h2 id="essays-heading" className={styles.sectionTitle}>
              <span className={styles.titleNum}>4.</span>{" "}
              <span className={styles.titleSerif}>Essays and Blogs</span>
            </h2>
          </div>

          <div className={styles.filterBar} role="tablist" aria-label="Filter essays">
            {ESSAY_FILTERS.map((filter) => {
              const active = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(filter)}
                  className={
                    active
                      ? `${styles.filterPill} ${styles.filterPillActive}`
                      : `${styles.glass} ${styles.filterPill}`
                  }
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.essaysGrid} data-reveal>
          {visibleEssays.map((essay) => (
            <article
              key={essay.id}
              className={`${styles.glass} ${styles.essayCard}`}
            >
              <div className={styles.cardTopRow}>
                <span className={styles.metaBadge}>{essay.tag}</span>
                <span className={styles.metaMuted}>
                  {essay.date} · {essay.readTime}
                </span>
              </div>

              <h3 className={styles.essayTitle}>{essay.title}</h3>
              <p className={styles.essaySubtitle}>{essay.subtitle}</p>
              <p className={styles.essayCardBlurb}>{essay.cardBlurb}</p>

              <div className={styles.essayFooter}>
                <span className={styles.metaMuted}>{essay.footerLabel}</span>
                <button
                  type="button"
                  className={styles.readButton}
                  onClick={() => openEssay(essay)}
                >
                  Read essay
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 5. Contact */}
      <section
        id="contact"
        className={styles.section}
        aria-labelledby="contact-heading"
      >
        <div className={styles.contactCard} data-reveal>
          {/* Layered atmospheric background */}
          <div className={styles.contactAtmosphere} aria-hidden="true" />
          <div className={styles.contactDotGrid} aria-hidden="true" />
          <div className={styles.contactGrain} aria-hidden="true" />
          <div className={styles.contactTopHairline} aria-hidden="true" />
          <span className={styles.contactWatermark} aria-hidden="true">
            i<span className={styles.contactWatermarkDot}>.</span>
          </span>

          {/* Top-left live Singapore status stamp */}
          <div className={styles.contactStatusStamp}>
            <span className={styles.statusDot} aria-hidden="true" />
            <span>
              Singapore{sgtTime ? ` · ${sgtTime} SGT` : " · SGT"}
            </span>
          </div>

          {/* Bottom-right coordinates stamp */}
          <span className={styles.contactCoords} aria-hidden="true">
            1.3521° N, 103.8198° E
          </span>

          <div className={styles.contactContent}>
            <span className={styles.metaBadge}>Contact</span>
            <h2 id="contact-heading" className={styles.contactTitle}>
              Let&apos;s connect.
            </h2>
            <p className={styles.contactSubtitle}>
              Open to conversations on economics, finance, applied AI, and web
              projects. Reach me on Instagram or LinkedIn anytime.
            </p>

            <div className={styles.contactButtons}>
              <a
                href="https://instagram.com/5g15isaac"
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.contactBtn} ${styles.instagramBtn}`}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
                <span>Follow on Instagram</span>
                <span className={styles.contactHandle}>(@5g15isaac)</span>
              </a>

              <a
                href="https://www.linkedin.com/in/isaac-chong-041755327"
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.contactBtn} ${styles.linkedinBtn}`}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
                <span>Connect on LinkedIn</span>
              </a>
            </div>

            <p className={styles.contactEmailLine}>
              <span>Or email me directly at </span>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className={styles.inlineLink}
              >
                {CONTACT_EMAIL}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className={
                  copiedEmail
                    ? `${styles.copyEmailBtn} ${styles.copyEmailBtnCopied}`
                    : styles.copyEmailBtn
                }
                aria-label="Copy email address"
              >
                {copiedEmail ? "Copied ✓" : "Copy"}
              </button>
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.pageFooter}>
        <div className={styles.footerBrand}>
          <a href="#home" className={styles.footerWordmark}>
            isaac.
          </a>
          <span className={styles.footerCopyright}>
            © 2026 Isaac Chong · Singapore
          </span>
        </div>
        <div className={styles.footerLinks}>
          <a href="#home" className={styles.footerLink}>
            ↑ Back to top
          </a>
          <a
            href="mailto:isaacchong5g15@gmail.com"
            className={styles.footerLink}
          >
            isaacchong5g15@gmail.com
          </a>
          <a
            href={safeHref(CRAFTLINE_URL)}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.footerLink}
          >
            Craftline Studio ↗
          </a>
          <a
            href="https://instagram.com/5g15isaac"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.footerLink}
          >
            @5g15isaac
          </a>
          <a
            href="https://www.linkedin.com/in/isaac-chong-041755327"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.footerLink}
          >
            LinkedIn
          </a>
          <a
            href="https://github.com/5g15"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.footerLink}
          >
            GitHub
          </a>
        </div>
      </footer>

      {/* Essay Reader Modal */}
      {selectedEssay && (
        <div
          ref={modalBackdropRef}
          onScroll={handleModalScroll}
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="essay-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeEssay();
          }}
        >
          <div className={styles.readingProgressTrack} aria-hidden="true">
            <div
              className={styles.readingProgressFill}
              style={{ width: `${readProgress}%` }}
            />
          </div>

          <article className={`${styles.glass} ${styles.modalPanel}`}>
            <div className={styles.modalHeader}>
              <div className={styles.modalMeta}>
                <span className={styles.metaBadge}>{selectedEssay.tag}</span>
                <span className={styles.metaMuted}>
                  {selectedEssay.date} · {selectedEssay.readTime}
                </span>
              </div>
              <button
                type="button"
                className={`${styles.glass} ${styles.closeButton}`}
                onClick={closeEssay}
                aria-label="Close essay reader"
              >
                Close ×
              </button>
            </div>

            <div className={styles.modalInner}>
              <h2 id="essay-modal-title" className={styles.modalTitle}>
                {selectedEssay.title}
              </h2>
              <p className={styles.modalSubtitle}>{selectedEssay.subtitle}</p>

              <div className={styles.thesisBox}>
                <strong className={styles.thesisLabel}>Key Thesis — </strong>
                {selectedEssay.keyThesis}
              </div>

              <ul className={styles.keyPointsList}>
                {selectedEssay.takeaways.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>

              <div className={styles.modalBody}>
                {selectedEssay.body.map((block, index) =>
                  renderEssayBlock(block, index),
                )}
              </div>

              <section className={styles.referencesSection} aria-labelledby="references-heading">
                <h3 id="references-heading" className={styles.referencesHeading}>
                  References &amp; Further Reading
                </h3>
                <ul className={styles.referencesList}>
                  {selectedEssay.references.map((ref) => (
                    <li key={ref}>{renderInlineFormatting(ref)}</li>
                  ))}
                </ul>
              </section>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
