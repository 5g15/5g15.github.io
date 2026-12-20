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

export function Sections() {
  const [activeFilter, setActiveFilter] = useState<EssayFilter>("All");
  const [selectedEssay, setSelectedEssay] = useState<EssayItem | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const modalBackdropRef = useRef<HTMLDivElement>(null);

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
    if (!selectedEssay) return;

    if (modalBackdropRef.current) {
      modalBackdropRef.current.scrollTop = 0;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedEssay(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedEssay]);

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
                      <span className={styles.metricLabel}>{metric.label}</span>
                      <span className={styles.metricValue}>{metric.value}</span>
                    </div>
                  ))}
                </div>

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
                <span className={styles.achievementYear}>{item.year}</span>
                <span className={styles.metaBadge}>{item.badge}</span>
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
                  onClick={() => setSelectedEssay(essay)}
                >
                  Read essay
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.pageFooter}>
        <a href="#home" className={styles.footerWordmark}>
          isaac.
        </a>
        <div className={styles.footerLinks}>
          <a href="#home" className={styles.footerLink}>
            ↑ Back to top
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
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="essay-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedEssay(null);
          }}
        >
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
                onClick={() => setSelectedEssay(null)}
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
