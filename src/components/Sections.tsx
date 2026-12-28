import {
  useEffect,
  useRef,
  useState,
  type AnimationEvent,
  type PointerEvent,
} from "react";
import { Code2, FlaskConical, Sprout } from "lucide-react";
import {
  AWARDS,
  AWARD_FILTERS,
  CRAFTLINE_URL,
  EXPERIENCE,
  PROJECTS,
  RAFFLES_SUBJECTS,
  SOCIAL_LINKS,
  type AwardFilter,
  type ProjectMedia,
  type ProjectTheme,
  type SocialBrand,
} from "../data/content";
import { safeHref } from "../lib/safeUrl";
import { ProjectCardFrame } from "./ProjectCardFrame";
import styles from "./Sections.module.css";

const BRAND_CLASS_MAP: Record<SocialBrand, string> = {
  craftline: styles.brandCraftline,
  instagram: styles.brandInstagram,
  linkedin: styles.brandLinkedin,
  github: styles.brandGithub,
};

function renderBrandIcon(brand: SocialBrand) {
  switch (brand) {
    case "craftline":
      return (
        <svg viewBox="0 0 64 64" width="18" height="18" aria-hidden="true">
          <path
            d="M48 14H25L15 24V40L25 50H48V40H33L25 32L33 24H48Z"
            fill="none"
            stroke="#F3ECE1"
            strokeWidth="6"
            strokeLinejoin="miter"
          />
          <path
            d="M30 27L25 32L30 37"
            fill="none"
            stroke="#E3432F"
            strokeWidth="6"
            strokeLinejoin="miter"
          />
        </svg>
      );
    case "instagram":
      return (
        <svg
          width="18"
          height="18"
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
      );
    case "linkedin":
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      );
    case "github":
      return (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
        </svg>
      );
  }
}

function handleJellyPointerDown(e: PointerEvent<HTMLAnchorElement>) {
  if (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }
  const el = e.currentTarget;
  el.classList.remove(styles.isJelly);
  void el.offsetWidth;
  el.classList.add(styles.isJelly);
}

function handleJellyAnimationEnd(e: AnimationEvent<HTMLAnchorElement>) {
  e.currentTarget.classList.remove(styles.isJelly);
}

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
  const [activeAwardFilter, setActiveAwardFilter] = useState<AwardFilter>("All");
  const [sgtTime, setSgtTime] = useState<string>(() =>
    formatSingaporeTime(new Date()),
  );
  const [copiedEmail, setCopiedEmail] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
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

  const visibleAwards =
    activeAwardFilter === "All"
      ? AWARDS
      : activeAwardFilter === "Academic & Research"
        ? AWARDS.filter(
            (award) =>
              award.category === "Academic" || award.category === "Research",
          )
        : AWARDS.filter((award) => award.category === activeAwardFilter);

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
              I explore macroeconomics, equities research, and applied AI,
              investigate sustainable environmental chemistry, and build
              neighbourhood sustainability initiatives such as Green Horizons in
              Marsiling.
            </p>
            <div className={styles.pillRow}>
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={safeHref(link.href)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onPointerDown={handleJellyPointerDown}
                  onAnimationEnd={handleJellyAnimationEnd}
                  className={`${styles.brandPillBtn} ${styles.socialPill} ${BRAND_CLASS_MAP[link.brand]}`}
                >
                  {renderBrandIcon(link.brand)}
                  <span>{link.label}</span>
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

      {/* 3. Experience */}
      <section
        id="experience"
        className={styles.section}
        aria-labelledby="experience-heading"
      >
        <div className={styles.sectionHeader} data-reveal>
          <span className={styles.sectionTag}>03 / Experience</span>
          <h2 id="experience-heading" className={styles.sectionTitle}>
            <span className={styles.titleNum}>3.</span>{" "}
            <span className={styles.titleSerif}>Experience</span>
          </h2>
        </div>

        <ol className={styles.experienceTimeline}>
          {EXPERIENCE.map((item) => (
            <li key={item.id} className={styles.timelineItem} data-reveal>
              <span className={styles.timelineDot} aria-hidden="true" />
              <article className={`${styles.glass} ${styles.experienceCard}`}>
                <div className={styles.experienceMeta}>
                  <span className={styles.experiencePeriod}>{item.period}</span>
                  <span className={styles.experienceSep} aria-hidden="true">
                    ·
                  </span>
                  <span className={styles.experienceDomain}>{item.domain}</span>
                </div>
                <h3 className={styles.experienceTitle}>
                  {item.role}, {item.organization}
                </h3>
                <p className={styles.experienceSummary}>{item.summary}</p>
              </article>
            </li>
          ))}
        </ol>
      </section>

      {/* 4. Honours & Awards */}
      <section
        id="awards"
        className={styles.section}
        aria-labelledby="awards-heading"
      >
        <div className={styles.sectionHeaderRow} data-reveal>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTag}>04 / Recognition</span>
            <h2 id="awards-heading" className={styles.sectionTitle}>
              <span className={styles.titleNum}>4.</span>{" "}
              <span className={styles.titleSerif}>Honours &amp; Awards</span>
            </h2>
          </div>

          <div
            className={styles.filterBar}
            role="tablist"
            aria-label="Filter honours and awards"
          >
            {AWARD_FILTERS.map((filter) => {
              const active = activeAwardFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveAwardFilter(filter)}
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

        <div className={styles.awardsGrid} data-reveal>
          {visibleAwards.map((award) => (
            <article
              key={award.id}
              className={`${styles.glass} ${styles.awardCard}`}
            >
              <div className={styles.awardMeta}>
                <span className={styles.awardCategoryPill}>
                  {award.category}
                </span>
                <span className={styles.awardYear}>{award.year}</span>
              </div>
              <h3 className={styles.awardTitle}>{award.title}</h3>
              <p className={styles.awardContext}>{award.context}</p>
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
                onPointerDown={handleJellyPointerDown}
                onAnimationEnd={handleJellyAnimationEnd}
                className={`${styles.brandPillBtn} ${styles.contactBtn} ${styles.brandInstagram}`}
              >
                {renderBrandIcon("instagram")}
                <span>Follow on Instagram</span>
                <span className={styles.contactHandle}>(@5g15isaac)</span>
              </a>

              <a
                href="https://www.linkedin.com/in/isaac-chong-041755327"
                target="_blank"
                rel="noopener noreferrer"
                onPointerDown={handleJellyPointerDown}
                onAnimationEnd={handleJellyAnimationEnd}
                className={`${styles.brandPillBtn} ${styles.contactBtn} ${styles.brandLinkedin}`}
              >
                {renderBrandIcon("linkedin")}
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
    </div>
  );
}
