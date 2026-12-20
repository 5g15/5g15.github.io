import { useEffect, useRef, useState } from "react";
import { Code2, FlaskConical, Sprout } from "lucide-react";
import {
  ACHIEVEMENTS,
  CRAFTLINE_URL,
  ESSAYS,
  ESSAY_FILTERS,
  PROJECTS,
  RAFFLES_SUBJECTS,
  SOCIAL_LINKS,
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

export function Sections() {
  const [activeFilter, setActiveFilter] = useState<EssayFilter>("All");
  const [selectedEssay, setSelectedEssay] = useState<EssayItem | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const visibleEssays =
    activeFilter === "All"
      ? ESSAYS
      : ESSAYS.filter((essay) => essay.category === activeFilter);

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
                <span className={styles.metaBadge}>
                  {essay.index} · {essay.badge}
                </span>
                <span className={styles.metaMuted}>
                  {essay.date} · {essay.readTime}
                </span>
              </div>

              <h3 className={styles.essayTitle}>{essay.title}</h3>
              <p className={styles.essaySubtitle}>{essay.subtitle}</p>
              <p className={styles.prose}>{essay.summary}</p>

              <div className={styles.essayFooter}>
                <span className={styles.metaMuted}>{essay.venue}</span>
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
                <span className={styles.metaBadge}>
                  {selectedEssay.index} · {selectedEssay.badge}
                </span>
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
                Close ✕
              </button>
            </div>

            <h2 id="essay-modal-title" className={styles.modalTitle}>
              {selectedEssay.title}
            </h2>
            <p className={styles.modalSubtitle}>{selectedEssay.subtitle}</p>

            <div className={styles.thesisBox}>
              <strong className={styles.thesisLabel}>Key Thesis — </strong>
              {selectedEssay.thesis}
            </div>

            <ul className={styles.keyPointsList}>
              {selectedEssay.keyPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>

            <div className={styles.modalBody}>
              {selectedEssay.sections.map((sec) => (
                <section key={sec.heading} className={styles.essaySubSection}>
                  <h3 className={styles.essaySubHeading}>{sec.heading}</h3>
                  {sec.paragraphs.map((para) => (
                    <p key={para} className={styles.modalParagraph}>
                      {para}
                    </p>
                  ))}
                  {sec.pullQuote && (
                    <blockquote className={styles.pullQuote}>
                      “{sec.pullQuote}”
                    </blockquote>
                  )}
                </section>
              ))}
            </div>

            {selectedEssay.externalLink && (
              <div className={styles.modalFooter}>
                <a
                  href={safeHref(selectedEssay.externalLink.href)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.limeLink}
                >
                  {selectedEssay.externalLink.label} ↗
                </a>
              </div>
            )}
          </article>
        </div>
      )}
    </div>
  );
}
