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

export type EssayFilter =
  | "All"
  | "H3 Economics & Markets"
  | "Market Structure & Game Theory"
  | "AI & Labor";

export interface EssaySection {
  heading: string;
  paragraphs: string[];
  pullQuote?: string;
}

export interface EssayItem {
  id: string;
  index: string;
  category: Exclude<EssayFilter, "All">;
  badge: string;
  date: string;
  readTime: string;
  venue: string;
  title: string;
  subtitle: string;
  summary: string;
  thesis: string;
  keyPoints: string[];
  sections: EssaySection[];
  externalLink?: { label: string; href: string };
}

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

export const ESSAY_FILTERS: EssayFilter[] = [
  "All",
  "H3 Economics & Markets",
  "Market Structure & Game Theory",
  "AI & Labor",
];

export const ESSAYS: EssayItem[] = [
  {
    id: "game-theory-pricing-power",
    index: "01",
    category: "Market Structure & Game Theory",
    badge: "H3 Economics",
    date: "Nov 2026",
    readTime: "7 min read",
    venue: "H3 Economics · Independent Research",
    title: "Game Theory, Industrial Organization & Oligopolistic Pricing Power",
    subtitle:
      "Strategic equilibrium, entry deterrence, and why contestability matters more than headline market-share concentration.",
    summary:
      "Microeconomic analysis connecting H3 industrial organization theory with real-world platform competition, price leadership, and credible commitment games.",
    thesis:
      "High market share alone does not guarantee durable supernormal profits; pricing power survives only when incumbents control irreversible switching costs, regulatory bottlenecks, or credible capacity deterrence.",
    keyPoints: [
      "Repeated Bertrand and Cournot games explain why capacity commitments often yield more stable margins than pure price wars.",
      "High fixed R&D paired with low marginal serving costs creates natural oligopolies — unless open standards preserve contestability.",
      "Separating cyclical pricing power from structural barriers to entry prevents overpaying for temporary scarcity rents.",
    ],
    sections: [
      {
        heading: "I. Beyond Static Textbook Concentration Ratios",
        paragraphs: [
          "Surface-level market commentary often equates a high four-firm concentration ratio with an unassailable monopoly. Yet industrial organization theory — and Baumol's theory of contestable markets — shows that potential entry disciplines incumbent pricing whenever sunk costs are low.",
          "To evaluate whether an incumbent truly holds durable pricing power, we must examine the strategic game played against marginal entrants: what irreversible commitments deter entry, and how rapidly do customers defect when relative quality shifts?",
        ],
      },
      {
        heading: "II. Credible Threats in Repeated Strategic Games",
        paragraphs: [
          "In single-period games, aggressive price cutting to deter entrants is rarely subgame-perfect because once entry occurs, accommodation yields higher payoffs than mutual value destruction. Across repeated horizons, however, reputation effects, vertical integration, and pre-committed distribution capacity transform empty threats into credible equilibrium outcomes.",
        ],
        pullQuote:
          "Markets rarely reward narrative dominance for long; they reward players whose structural incentives make defection costly and imitation slow.",
      },
      {
        heading: "III. Implications for Capital Allocation",
        paragraphs: [
          "Reading financial statements through an H3 microeconomic lens sharpens business judgment. Gross margin durability, customer acquisition payback, and working-capital leverage are simply accounting reflections of underlying game-theoretic bargaining power between firms, suppliers, and buyers.",
        ],
      },
    ],
  },
  {
    id: "ai-markets-labor",
    index: "02",
    category: "AI & Labor",
    badge: "Markets & AI",
    date: "Oct 2026",
    readTime: "6 min read",
    venue: "Macro & Markets · Independent Research",
    title: "AI's Structural Impact on Financial Markets, Margins & Knowledge Labor",
    subtitle:
      "Separating real productivity compounding from capex-driven narrative inflation.",
    summary:
      "An empirical look at how plummeting cognitive inference costs reshape task complementarity, white-collar wage dispersion, and equity duration pricing.",
    thesis:
      "Artificial intelligence behaves less like a uniform labor replacement and more like an asymmetric collapse in the price of routine synthesis — raising the return on verification, judgment, and scarce institutional bottlenecks.",
    keyPoints: [
      "When routine analytical production becomes abundant, economic rents migrate to auditability, proprietary distribution, and accountable decision-making.",
      "Front-loaded infrastructure capex creates a timing mismatch between depreciation schedules and verified enterprise cash flows.",
      "Labor market adjustment occurs primarily through task reallocation within roles rather than wholesale occupation extinction.",
    ],
    sections: [
      {
        heading: "I. Task Complementarity vs. Substitution",
        paragraphs: [
          "Economic history demonstrates that general-purpose technologies rarely map one-to-one onto job destruction. Instead, they unbundle occupations into constituent tasks — automating low-ambiguity drafting, coding, and summarization while increasing the marginal value of problem framing and cross-domain verification.",
          "In financial analysis, the ability to read ten filings in ten minutes no longer confers edge once every desk possesses the same synthesizer. Edge shifts upward to forming non-consensus hypotheses and stress-testing underlying economic assumptions.",
        ],
      },
      {
        heading: "II. Capex Cycles and Market Discipline",
        paragraphs: [
          "Every technological wave attracts speculative capital that conflates gross revenue growth with durable return on invested capital. Evaluating AI-exposed equities through disciplined unit economics — inference gross margins, net retention after pilot budgets expire, and free-cash-flow conversion — cuts cleanly through hype cycles.",
        ],
        pullQuote:
          "Skeptical of hype, constructive on compounding fundamentals: technology changes cost curves, never the laws of discounted cash flow.",
      },
    ],
  },
  {
    id: "sg-sneer-macro",
    index: "03",
    category: "H3 Economics & Markets",
    badge: "Macro Note",
    date: "Sep 2026",
    readTime: "5 min read",
    venue: "H3 Macroeconomics · Singapore",
    title: "Small Open Economy Transmission: Singapore's S$NEER Policy Band",
    subtitle:
      "Why Singapore targets the nominal effective exchange rate over policy interest rates, and how external rate cycles pass through domestic liquidity.",
    summary:
      "Examining the Impossible Trinity in practice: why trade openness exceeding 300% of GDP makes the S$NEER slope and re-centering Singapore's primary anti-inflation anchor.",
    thesis:
      "Institutional monetary frameworks must mirror economic structure; in a frictionless financial hub dominated by trade, exchange-rate band calibration stabilizes domestic purchasing power far more cleanly than domestic interest-rate targeting.",
    keyPoints: [
      "Open capital accounts and exchange-rate management require accepting global USD/SORA interest-rate pass-through under the Mundell-Fleming trilemma.",
      "Gradual S$NEER slope appreciation dampens persistent imported inflation while preserving long-run export competitiveness.",
      "Discrete midpoint re-centering acts as an immediate shock absorber during sudden external commodity or supply-chain spikes.",
    ],
    sections: [
      {
        heading: "I. Structure Dictates Instrument",
        paragraphs: [
          "Textbook monetary transmission assumes domestic credit channels dominate aggregate demand. In Singapore, where merchandise and services trade routinely exceeds three times GDP, imported intermediate and consumer prices drive headline CPI far more directly than domestic mortgage sensitivity.",
          "By steering the trade-weighted S$NEER within an undisclosed band defined by slope, width, and level centering, MAS matches monetary policy mechanics directly to the architecture of a small open economy.",
        ],
      },
      {
        heading: "II. Reading Domestic Liquidity & Asset Pricing",
        paragraphs: [
          "Understanding why domestic SORA tracks global funding markets — even while MAS tightens or eases via the exchange rate — clarifies cross-asset pricing for Singapore REITs, banks, and sovereign curves across global rate cycles.",
        ],
      },
    ],
  },
];
