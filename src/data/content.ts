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

export interface ProjectMedia {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  layout: "split" | "inline";
  href?: string;
}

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
  media?: ProjectMedia;
}

export interface ExperienceItem {
  id: string;
  period: string;
  domain: string;
  role: string;
  organization: string;
  summary: string;
}

export type AwardCategory = "Sports" | "Academic" | "Research" | "Service";

export const AWARD_FILTERS = [
  "All",
  "Academic & Research",
  "Sports",
  "Service",
] as const;

export type AwardFilter = (typeof AWARD_FILTERS)[number];

export interface AwardItem {
  id: string;
  category: AwardCategory;
  year: string;
  title: string;
  context: string;
}

export const CRAFTLINE_URL = "https://craftlinestudio.pages.dev/";

export type SocialBrand = "craftline" | "instagram" | "linkedin" | "github";

export const SOCIAL_LINKS: ReadonlyArray<{
  brand: SocialBrand;
  label: string;
  href: string;
}> = [
  { brand: "craftline", label: "Craftline Studio", href: CRAFTLINE_URL },
  {
    brand: "instagram",
    label: "Instagram · @5g15isaac",
    href: "https://instagram.com/5g15isaac",
  },
  {
    brand: "linkedin",
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/isaac-chong-041755327",
  },
  { brand: "github", label: "GitHub · 5g15", href: "https://github.com/5g15" },
];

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
    href: "https://docs.google.com/presentation/d/1llqvFKYQeAU7JkOkEzZa9NAapjU95IvJ/preview",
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
    media: {
      src: "/images/green-horizons-workshop.webp",
      alt: "Hands-on household composting workshop led by Green Horizons with Marsiling residents in Singapore",
      caption: "Marsiling Zone 3 RN Centre — resident composting workshop",
      width: 900,
      height: 484,
      layout: "split",
    },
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
    media: {
      src: "/images/craftline-studio-preview.webp",
      alt: "Craftline Web Studio live landing page hero featuring WebGL visual design for local Singapore SMEs",
      caption: "Live site — craftlinestudio.pages.dev",
      width: 900,
      height: 428,
      layout: "inline",
      href: CRAFTLINE_URL,
    },
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: "maybank-macro-research",
    period: "Planned",
    domain: "Macro Research",
    role: "Macro Research Intern",
    organization: "Maybank Investment Banking Group",
    summary:
      "Planned internship focused on Singapore and ASEAN macroeconomic research.",
  },
  {
    id: "craftline-web-studio",
    period: "Live Venture",
    domain: "Web Engineering",
    role: "Founder",
    organization: "Craftline Web Studio",
    summary:
      "Building fast, mobile-first websites for local Singapore SMEs using a spec-first free preview model, React, Vite, and S$0/month Cloudflare Pages hosting.",
  },
  {
    id: "green-horizons-marsiling",
    period: "2024 – 2026",
    domain: "Civic Leadership",
    role: "Project Lead",
    organization: "Green Horizons (Marsiling)",
    summary:
      "Student-led food waste diversion initiative in partnership with Marsiling Grassroots Organisations & People's Association — HDB composting stations and resident workshops.",
  },
  {
    id: "sac-capital-equities",
    period: "2024",
    domain: "Equities Research",
    role: "Equities Research Intern",
    organization: "SAC Capital",
    summary:
      "Shadowed equities analysts on SGX-listed companies, attended corporate earnings briefings, and completed 1-on-1 Bloomberg Terminal training basics.",
  },
];

export const AWARDS: AwardItem[] = [
  {
    id: "nsg-fencing-team",
    category: "Sports",
    year: "2025 – 2026",
    title: "A Division NSG Fencing Championships (2nd Place, Team)",
    context: "Raffles Institution Fencing team.",
  },
  {
    id: "ri-colours-award",
    category: "Sports",
    year: "2025 – 2026",
    title: "Colours Award",
    context: "Raffles Institution co-curricular recognition.",
  },
  {
    id: "community-service-team-award",
    category: "Service",
    year: "2024 – 2026",
    title: "Community Service Team Award (Environment)",
    context: "Raffles Junior College, awarded for Green Horizons.",
  },
  {
    id: "y5-academic-excellence",
    category: "Academic",
    year: "2025",
    title: "Year 5 Promotional Examination Academic Excellence Award",
    context: "Raffles Institution (PCME with H3 Economics).",
  },
  {
    id: "ysc-sysf-distinction",
    category: "Research",
    year: "2024",
    title: "29th Youth Science Conference / SYSF Distinction",
    context:
      "Certificate of Distinction for natural mucilage textile dye filtration.",
  },
  {
    id: "nsg-judo",
    category: "Sports",
    year: "2023",
    title: "B Division NSG Judo Championships (5th Place)",
    context: "National School Games representation.",
  },
  {
    id: "soo-tat-kun-history-prize",
    category: "Academic",
    year: "2023",
    title: "Soo Tat Kun History Prize",
    context: "First in Cohort for History (Year 3, Raffles Institution).",
  },
];
