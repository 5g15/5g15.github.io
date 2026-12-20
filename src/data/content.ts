export interface SubjectItem {
  code: string;
  subject: string;
  focus: string;
}

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ExternalLink {
  label: string;
  href: string;
}

export type ProjectTheme = "botanical" | "science" | "studio" | "default";

export interface ProjectItem {
  id: string;
  index: string;
  category: string;
  theme: ProjectTheme;
  date: string;
  title: string;
  subtitle: string;
  summary: string;
  thesis: string;
  metrics: ProjectMetric[];
  tags: string[];
  links?: ExternalLink[];
}

export interface AchievementItem {
  id: string;
  year: string;
  badge: string;
  title: string;
  organization: string;
  description: string;
  links?: ExternalLink[];
}

export {
  ESSAYS,
  ESSAY_FILTERS,
  type EssayBlock,
  type EssayFilter,
  type EssayItem,
} from "./essays";

export const CRAFTLINE_URL = "https://craftlinestudio.pages.dev/";

export const SOCIAL_LINKS = [
  { label: "Craftline Studio", href: CRAFTLINE_URL },
  { label: "Instagram · @5g15isaac", href: "https://instagram.com/5g15isaac" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/isaac-chong-041755327" },
  { label: "GitHub · 5g15", href: "https://github.com/5g15" },
] as const;

export const GREEN_HORIZONS_LINKS: ExternalLink[] = [
  { label: "Facebook Post", href: "https://www.facebook.com/share/p/199H9jUmPm/" },
  {
    label: "Instagram Reel",
    href: "https://www.instagram.com/reel/DRlhO2SE2Uq/?utm_source=ig_web_copy_link",
  },
  { label: "Facebook Reel", href: "https://www.facebook.com/share/r/1GL2HjKTw7/" },
];

export const FILTRATION_SLIDES_LINKS: ExternalLink[] = [
  {
    label: "Presentation Slides",
    href: "https://docs.google.com/presentation/d/1llqvFKYQeAU7JkOkEzZa9NAapjU95IvJ/edit?usp=drivesdk&ouid=102925506142402244323&rtpof=true&sd=true",
  },
];

export const RAFFLES_SUBJECTS: SubjectItem[] = [
  {
    code: "H3",
    subject: "Economics",
    focus: "Game theory, industrial organization, market structure & extended macro policy",
  },
  {
    code: "H2",
    subject: "Economics",
    focus: "Microeconomic equilibrium, market failure, trade & macroeconomic management",
  },
  {
    code: "H2",
    subject: "Mathematics",
    focus: "Calculus, probability distributions, hypothesis testing & quantitative modeling",
  },
  {
    code: "H2",
    subject: "Physics",
    focus: "Classical mechanics, electromagnetism, waves & physical systems analysis",
  },
  {
    code: "H2",
    subject: "Chemistry",
    focus: "Physical thermodynamics, kinetics, analytical chemistry & organic synthesis",
  },
  {
    code: "H1",
    subject: "General Paper",
    focus: "Critical argumentation, epistemology, technology & global socio-economic affairs",
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "green-horizons",
    index: "01",
    category: "Civic Sustainability",
    theme: "botanical",
    date: "2024 – 2026",
    title: "Green Horizons — Marsiling Food Waste & Composting Initiative",
    subtitle: "Student-led neighbourhood food waste diversion in Singapore",
    summary:
      "Translated residential sustainability goals into permanent neighbourhood infrastructure — combining on-site HDB composting bin installations, hands-on resident workshops, and practical kitchen sorting pamphlets. Awarded the Community Service Team Award (Environment) by Raffles Junior College.",
    thesis:
      "Household sustainability habits stick when behavioural friction disappears: placing accessible composting stations right inside community touchpoints closes the intention–action gap.",
    metrics: [
      {
        label: "Award · Raffles Junior College",
        value: "Community Service Team Award (Environment)",
      },
      { label: "Infrastructure", value: "Composting Stations" },
      { label: "Outreach", value: "Resident Workshops" },
    ],
    tags: [
      "Marsiling Constituency Office",
      "Marsiling Community Club",
      "People's Association",
      "Marsiling Zone 3 RN Centre",
      "4 Grassroots Partners",
    ],
    links: GREEN_HORIZONS_LINKS,
  },
  {
    id: "mucilage-water-filtration",
    index: "02",
    category: "Science Research",
    theme: "science",
    date: "2024",
    title: "Peperomia pellucida & Okra Mucilage for Textile Dye Filtration",
    subtitle: "Comparing botanical mucilages for methylene blue removal in alkaline wastewater",
    summary:
      "Comparative experimental study testing whether Peperomia pellucida mucilage could rival okra mucilage in removing methylene blue dye from simulated textile effluent. Both extracts reached peak removal at pH 10; while okra mucilage led across most trials, enclosing Peperomia pellucida in permeable tea bags delivered reliable dye capture in a clean, deployable filter format.",
    thesis:
      "Although okra mucilage showed higher dye uptake in most tests, tea-bag-encapsulated Peperomia pellucida demonstrates a practical, low-cost, and biodegradable approach to treating textile wastewater in rural communities.",
    metrics: [
      { label: "Recognition", value: "YSC Distinction" },
      { label: "Optimal Condition", value: "pH 10 Wastewater" },
      { label: "Target Dye", value: "Methylene Blue" },
    ],
    tags: [
      "Youth Science Conference",
      "Peperomia pellucida",
      "Okra Mucilage",
      "Textile Wastewater",
    ],
    links: FILTRATION_SLIDES_LINKS,
  },
  {
    id: "craftline-web-studio",
    index: "03",
    category: "Web Studio",
    theme: "studio",
    date: "Live Venture",
    title: "Craftline Web Studio — Local Singapore SME Web Engineering",
    subtitle: "Zero-risk, spec-first websites for Singapore cafes, bakeries & neighbourhood studios",
    summary:
      "Founded an independent Singapore web studio rebuilding outdated Wix, Carrd, and social-only presences for local heartland businesses. Every prospect receives a working mobile-first live preview before paying a dollar—engineered with React, Vite, interactive 3D showcases, Google Sheets self-editable menus, LocalBusiness JSON-LD SEO, and S$0/month Cloudflare Pages hosting.",
    thesis:
      "Preview first, own it outright, pay zero monthly retainers: making agency-grade web engineering accessible to Singapore's neighbourhood founders.",
    metrics: [
      { label: "Model", value: "Spec-First · S$199–S$349" },
      { label: "Hosting", value: "S$0/mo Cloudflare Pages" },
      { label: "Stack", value: "React, Vite, WebGL & 3D" },
    ],
    tags: ["Web Engineering", "Local SEO", "Cloudflare Pages", "Singapore SMEs"],
    links: [{ label: "Visit Craftline", href: CRAFTLINE_URL }],
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: "green-horizons-partnership",
    year: "2024 – 2026",
    badge: "Civic Leadership",
    title: "Four-Institution Grassroots Deployment — Green Horizons",
    organization: "Marsiling Constituency Office · People's Association",
    description:
      "Coordinated formal site approvals, ongoing bin maintenance workflows, and community composting workshops across Marsiling Constituency Office, Marsiling Community Club, People's Association, and Marsiling Zone 3 RN Centre. Awarded the Community Service Team Award (Environment) by Raffles Junior College.",
    links: GREEN_HORIZONS_LINKS,
  },
  {
    id: "h3-economics",
    year: "Year 6",
    badge: "Academic",
    title: "H3 Economics Extension Track — Raffles Institution",
    organization: "Raffles Institution · GCE A-Levels",
    description:
      "Pursuing extended university-level economic inquiry in game theory, industrial organization, market failure remedies, and macroeconomic policy alongside H2 Physics, Chemistry, Mathematics, and Economics.",
  },
  {
    id: "ysc-distinction",
    year: "2024",
    badge: "Distinction",
    title: "Certificate of Distinction — Youth Science Conference (YSC)",
    organization: "Science Centre Singapore · Environmental Research",
    description:
      "Recognized for experimental rigor and real-world sustainability impact in benchmarking Peperomia pellucida against okra mucilage for methylene blue textile dye filtration at pH 10 — including a low-cost tea-bag filter format tailored for rural wastewater treatment.",
    links: FILTRATION_SLIDES_LINKS,
  },
  {
    id: "top-in-history-2023",
    year: "2023",
    badge: "Top in Cohort",
    title: "Top in History — Year 3, Raffles Institution",
    organization: "Raffles Institution · Academic Award",
    description:
      "Awarded Top in History in Year 3 at Raffles Institution for achieving the highest cohort standing in historical analysis, primary source evaluation, and structured argumentation.",
  },
];
