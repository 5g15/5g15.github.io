import type { ProjectTheme } from "../data/content";
import styles from "./ProjectCardFrame.module.css";

interface ProjectCardFrameProps {
  theme: ProjectTheme;
}

export function ProjectCardFrame({ theme }: ProjectCardFrameProps) {
  return (
    <div
      className={styles.frame}
      data-theme={theme}
      aria-hidden="true"
    >
      {/* Subtle themed inner corner highlight (gently brightens on card hover) */}
      <span className={styles.cornerGlow} />

      {theme === "botanical" && (
        <>
          {/* Top-right delicate fine-line botanical sprig */}
          <svg
            className={`${styles.svgLayer} ${styles.botanicalTopRight}`}
            viewBox="0 0 180 150"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M178 4 C146 18 122 44 102 78 C91 97 78 112 60 124"
              stroke="#A7F3D0"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <path
              d="M138 28 C122 22 106 26 96 38 C112 42 128 38 138 28 Z"
              stroke="#A7F3D0"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <path
              d="M116 56 C132 54 146 60 154 72 C138 74 124 68 116 56 Z"
              stroke="#A7F3D0"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <path
              d="M94 86 C78 82 64 88 56 100 C72 102 86 96 94 86 Z"
              stroke="#A7F3D0"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <circle cx="156" cy="18" r="2.2" fill="#D9F94D" fillOpacity="0.65" />
            <circle cx="80" cy="112" r="1.8" fill="#D9F94D" fillOpacity="0.55" />
          </svg>

          {/* Bottom-left delicate vine & leaves */}
          <svg
            className={`${styles.svgLayer} ${styles.botanicalBottomLeft}`}
            viewBox="0 0 170 130"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M4 126 C32 108 58 90 82 62 C92 50 104 42 118 36"
              stroke="#A7F3D0"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
            <path
              d="M36 104 C28 90 30 74 40 64 C48 76 46 92 36 104 Z"
              stroke="#A7F3D0"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <path
              d="M66 78 C82 78 96 86 102 98 C86 98 72 90 66 78 Z"
              stroke="#A7F3D0"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
            <circle cx="104" cy="44" r="2" fill="#D9F94D" fillOpacity="0.6" />
          </svg>
        </>
      )}

      {theme === "science" && (
        <>
          {/* Top-right translucent hexagonal molecular lattice */}
          <svg
            className={`${styles.svgLayer} ${styles.scienceTopRight}`}
            viewBox="0 0 210 170"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <radialGradient id="hexFade" cx="88%" cy="12%" r="78%">
                <stop offset="0%" stopColor="#BAE6FD" stopOpacity="1" />
                <stop offset="65%" stopColor="#BAE6FD" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g stroke="url(#hexFade)" strokeWidth="1.15">
              <polygon points="168,14 190,27 190,53 168,66 146,53 146,27" />
              <polygon points="124,14 146,27 146,53 124,66 102,53 102,27" />
              <polygon points="146,53 168,66 168,92 146,105 124,92 124,66" />
              <polygon points="190,53 212,66 212,92 190,105 168,92 168,66" />
              <polygon points="168,92 190,105 190,131 168,144 146,131 146,105" />
              <circle cx="146" cy="53" r="2.3" fill="#BAE6FD" fillOpacity="0.85" />
              <circle cx="168" cy="66" r="2.3" fill="#BAE6FD" fillOpacity="0.7" />
              <circle cx="124" cy="66" r="2" fill="#BAE6FD" fillOpacity="0.55" />
            </g>
          </svg>

          {/* Upper-left graduated cylinder / millimeter ruler ticks */}
          <svg
            className={`${styles.svgLayer} ${styles.scienceTopLeft}`}
            viewBox="0 0 28 116"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g stroke="#BAE6FD" strokeWidth="1" strokeLinecap="round">
              <line x1="2" y1="8" x2="15" y2="8" />
              <line x1="2" y1="18" x2="9" y2="18" />
              <line x1="2" y1="28" x2="9" y2="28" />
              <line x1="2" y1="38" x2="12" y2="38" />
              <line x1="2" y1="48" x2="9" y2="48" />
              <line x1="2" y1="58" x2="9" y2="58" />
              <line x1="2" y1="68" x2="15" y2="68" />
              <line x1="2" y1="78" x2="9" y2="78" />
              <line x1="2" y1="88" x2="9" y2="88" />
              <line x1="2" y1="98" x2="12" y2="98" />
              <line x1="2" y1="108" x2="7" y2="108" />
            </g>
          </svg>

          {/* Bottom-right tiny crosshair registration mark */}
          <svg
            className={`${styles.svgLayer} ${styles.scienceBottomRight}`}
            viewBox="0 0 28 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="14" cy="14" r="5.5" stroke="#BAE6FD" strokeWidth="1" />
            <line x1="14" y1="2" x2="14" y2="9" stroke="#BAE6FD" strokeWidth="1" />
            <line x1="14" y1="19" x2="14" y2="26" stroke="#BAE6FD" strokeWidth="1" />
            <line x1="2" y1="14" x2="9" y2="14" stroke="#BAE6FD" strokeWidth="1" />
            <line x1="19" y1="14" x2="26" y2="14" stroke="#BAE6FD" strokeWidth="1" />
          </svg>
        </>
      )}

      {theme === "studio" && (
        <>
          {/* Crisp 14px L-shaped drafting crop marks on all four corners */}
          <span className={`${styles.cropMark} ${styles.cropTL}`} />
          <span className={`${styles.cropMark} ${styles.cropTR}`} />
          <span className={`${styles.cropMark} ${styles.cropBL}`} />
          <span className={`${styles.cropMark} ${styles.cropBR}`} />

          {/* Top-right subtle translucent < /> geometric code-bracket watermark */}
          <svg
            className={`${styles.svgLayer} ${styles.studioWatermark}`}
            viewBox="0 0 112 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M36 14 L14 32 L36 50"
              stroke="#F3ECE1"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M64 10 L48 54"
              stroke="#D9F94D"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M76 14 L98 32 L76 50"
              stroke="#F3ECE1"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Bottom horizontal pixel-ruler ticks */}
          <svg
            className={`${styles.svgLayer} ${styles.studioRuler}`}
            viewBox="0 0 240 12"
            preserveAspectRatio="none"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g stroke="#F3ECE1" strokeWidth="1" strokeLinecap="round">
              <line x1="12" y1="12" x2="12" y2="5" />
              <line x1="24" y1="12" x2="24" y2="8" />
              <line x1="36" y1="12" x2="36" y2="8" />
              <line x1="48" y1="12" x2="48" y2="6" />
              <line x1="60" y1="12" x2="60" y2="8" />
              <line x1="72" y1="12" x2="72" y2="8" />
              <line x1="84" y1="12" x2="84" y2="4" />
              <line x1="96" y1="12" x2="96" y2="8" />
              <line x1="108" y1="12" x2="108" y2="8" />
              <line x1="120" y1="12" x2="120" y2="5" />
              <line x1="132" y1="12" x2="132" y2="8" />
              <line x1="144" y1="12" x2="144" y2="8" />
              <line x1="156" y1="12" x2="156" y2="4" />
              <line x1="168" y1="12" x2="168" y2="8" />
              <line x1="180" y1="12" x2="180" y2="8" />
              <line x1="192" y1="12" x2="192" y2="6" />
              <line x1="204" y1="12" x2="204" y2="8" />
              <line x1="216" y1="12" x2="216" y2="8" />
              <line x1="228" y1="12" x2="228" y2="5" />
            </g>
          </svg>
        </>
      )}

      {theme === "default" && (
        <>
          <span className={`${styles.cropMark} ${styles.cropTL}`} />
          <span className={`${styles.cropMark} ${styles.cropTR}`} />
          <span className={`${styles.cropMark} ${styles.cropBL}`} />
          <span className={`${styles.cropMark} ${styles.cropBR}`} />
        </>
      )}
    </div>
  );
}
