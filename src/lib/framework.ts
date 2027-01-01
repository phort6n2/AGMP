/* -------------------------------------------------------------------
 * The Auto Glass Marketing Framework™ — content model.
 *
 * The framework has two axes:
 *   1. STAGES  — where a shop is today (Invisible → Dominant). Diagnostic.
 *   2. PILLARS — the customer path used to organize the next investigation.
 *
 * Copy stays auto-glass specific while separating observable evidence from
 * hypotheses that still need to be checked for an individual shop.
 * ------------------------------------------------------------------- */

export type FrameworkStage = {
  n: string;
  name: string;
  headline: string;
  /** One-liner used in compact/summary contexts. */
  desc: string;
  /** Observable prompts an owner can compare with the shop's evidence. */
  symptoms: string[];
  /** A likely constraint to investigate, not a universal diagnosis. */
  bottleneck: string;
  /** What we do at this stage. */
  moves: string[];
  /** The measures that can help evaluate progress at this stage. */
  scoreboard: string[];
  /** Accent for the stage visuals. */
  accent: "amber" | "glass" | "signal";
};

export const frameworkStages: FrameworkStage[] = [
  {
    n: "01",
    name: "Invisible",
    headline: "Your shop is hard to find for core local searches",
    desc: "The shop relies heavily on referrals and repeat customers.",
    symptoms: [
      "Your profile rarely appears for the core searches you track",
      "Referrals and repeat customers supply most of the known demand",
      "Nearby drivers still say they did not know the shop was there",
      "Quiet days are difficult to explain from the available data",
    ],
    bottleneck:
      "Google may not have enough consistent evidence about the shop, its services, or its location. The profile, listings, reviews, and service pages should be checked before assuming demand is the problem.",
    moves: [
      "Review the Google Business Profile: services, service area, hours, and real shop photos",
      "Check name, address, and phone consistency across the directories that matter",
      "Connect structured data and owned profiles so the business identity is consistent",
      "Compare service pages with the jobs the shop actually performs",
    ],
    scoreboard: [
      "Map Pack impressions",
      "Calls directly from your Google profile",
      "Search visibility for the core terms you track",
    ],
    accent: "amber",
  },
  {
    n: "02",
    name: "Visible",
    headline: "You appear, but the inquiry flow is inconsistent",
    desc: "The shop has some visibility, while calls and forms still vary.",
    symptoms: [
      "The shop appears for some searches but rarely in the prominent results",
      "Known call and form volume varies from week to week",
      "The recorded job mix differs from the work the shop wants",
      "Drivers reach the business but may not complete the inquiry path",
    ],
    bottleneck:
      "Visibility outside prominent results can limit discovery. The inquiry path should also be checked for missed calls, unclear contact choices, and unanswered insurance questions.",
    moves: [
      "Review relevant links, citations, and third-party mentions that support local prominence",
      "Match location and job-type pages to real services and service areas",
      "Check the mobile path for load time, contact choices, and a clear insurance answer",
      "Measure response handling before assigning missed opportunities to traffic",
    ],
    scoreboard: [
      "Top-3 Map Pack rate for money terms",
      "Call answer and response rate",
      "Booked-job rate per inquiry",
    ],
    accent: "glass",
  },
  {
    n: "03",
    name: "Growing",
    headline: "Inquiry volume is steadier. Now inspect the job mix",
    desc: "The shop records more consistent opportunities and wants a different mix.",
    symptoms: [
      "The calendar is mostly full, but margin feels thin",
      "Too many $60 chip repairs, not enough replacements and calibrations",
      "You're ready for more volume than referrals can supply",
      "You want better jobs, not just more jobs",
    ],
    bottleneck:
      "The main constraint may be job mix rather than inquiry volume. Compare the shop's recorded repair, replacement, calibration, and fleet outcomes before changing targeting.",
    moves: [
      "Test high-intent replacement and calibration terms when paid search fits the shop",
      "Use search-term evidence to exclude irrelevant and low-fit paid traffic",
      "State insurance billing and calibration capability clearly where they apply",
      "Evaluate fleet and commercial channels against the shop's capacity",
      "Track whether trusted sources and AI assistants mention the shop accurately",
    ],
    scoreboard: [
      "Cost per booked job",
      "Job mix: repair vs. replacement vs. calibration",
      "Average ticket",
    ],
    accent: "glass",
  },
  {
    n: "04",
    name: "Dominant",
    headline: "You have strong visibility and need to protect it",
    desc: "The shop appears prominently and has evidence of consistent demand.",
    symptoms: [
      "The shop appears prominently across the searches it tracks",
      "Competitors may be bidding on the shop's name",
      "New customers report finding the shop online",
      "The owner is weighing protection, capacity, or expansion",
    ],
    bottleneck:
      "The next constraint may be protection, capacity, or expansion. Verify demand, service quality, and operating capacity before widening the market.",
    moves: [
      "Maintain relevant links, citations, and third-party mentions",
      "Keep service information accurate across search and AI sources",
      "Check branded search and paid results for avoidable leakage",
      "Model capacity before expanding the radius or adding a location",
    ],
    scoreboard: [
      "Share of local search voice",
      "Branded search volume",
      "AI assistant mention rate",
    ],
    accent: "signal",
  },
];

/* -------------------------------------------------------------------
 * The four pillars organize the customer path from discovery through outcome.
 * They are diagnostic categories rather than a guaranteed sequence.
 * ------------------------------------------------------------------- */

export type Pillar = {
  n: string;
  title: string;
  question: string;
  body: string;
  levers: string[];
  icon: "search" | "star" | "phone" | "chart";
};

export const frameworkPillars: Pillar[] = [
  {
    n: "01",
    title: "Get Found",
    question: "Can a driver with a cracked windshield find you at all?",
    body: "A driver may search from a phone soon after the damage happens. Maps, search results, and AI answers are visibility surfaces to measure, not proof that an inquiry occurred.",
    levers: [
      "Google Business Profile built for glass",
      "Map Pack ranking for money terms",
      "Service and location pages",
      "AI assistant visibility",
    ],
    icon: "search",
  },
  {
    n: "02",
    title: "Get Chosen",
    question: "Once they find you, why would they pick you over the chain?",
    body: "Drivers may compare several shops before contacting one. Reviews, mobile usability, service fit, and a clear insurance answer can all affect that choice.",
    levers: [
      "Relevant mentions on trusted third-party sources",
      "Insurance direct-bill made obvious",
      "ADAS calibration capability stated up front",
      "A site that converts on a phone",
    ],
    icon: "star",
  },
  {
    n: "03",
    title: "Get Booked",
    question: "Does the job actually make it onto your calendar?",
    body: "Glass damage can be time-sensitive. Track answered calls, text availability, form delivery, and follow-up before deciding where the inquiry path is breaking.",
    levers: [
      "Speed-to-lead on calls and texts",
      "Tap-to-text for drivers who won't call",
      "Missed-call capture",
      "A quote request with no friction",
    ],
    icon: "phone",
  },
  {
    n: "04",
    title: "Get Paid Well",
    question: "Are these jobs worth doing?",
    body: "A full calendar can still have the wrong mix for the shop's goals. Compare shop-recorded repair, replacement, calibration, and fleet outcomes before changing the campaign mix.",
    levers: [
      "Replacement and calibration targeting",
      "Fleet and commercial channels",
      "Negative keywords that kill low-value clicks",
      "Opportunity reporting separated from shop-marked outcomes",
    ],
    icon: "chart",
  },
];

/* -------------------------------------------------------------------
 * Points where an auto glass inquiry path may leak. Each is a prompt to
 * investigate with the shop's own visibility, response, and outcome data.
 * ------------------------------------------------------------------- */

export const leaks = [
  {
    stat: "Maps",
    title: "Weak local visibility",
    body: "Prominent local placement can affect discovery. Track the shop's real grid and query visibility before choosing the next move.",
  },
  {
    stat: "Reviews",
    title: "Thin or stale review evidence",
    body: "Drivers may compare recent reviews, rating patterns, and owner responses. Check the local competitors before deciding what the gap means.",
  },
  {
    stat: "Response",
    title: "Slow or missed response",
    body: "A missed call, text, or form can end the inquiry. Measure delivery and response handling before estimating the impact.",
  },
  {
    stat: "Claims",
    title: "The shop choice is unclear",
    body: "A driver may accept the claim route first presented. Explain the shop's supported insurance process accurately and within the owner's approved wording.",
  },
  {
    stat: "ADAS",
    title: "Calibration capability unclear",
    body: "If calibration capability or limitations are unclear, a driver may not know the shop fits the vehicle. State the real process and location requirements plainly.",
  },
  {
    stat: "Insurance",
    title: "Insurance answer buried",
    body: "A clear, accurate insurance answer can remove uncertainty. Avoid deductible or coverage promises the shop cannot verify.",
  },
];

/* -------------------------------------------------------------------
 * A phased implementation sequence. Timing depends on the starting evidence.
 * ------------------------------------------------------------------- */

export const timeline = [
  {
    window: "Phase 1",
    title: "Foundation and first fixes",
    body: "Audit the current path, repair confirmed gaps, and establish the measurement needed to judge later changes.",
    outcomes: [
      "Google Business Profile reviewed",
      "Listings and business identity checked",
      "Citation and entity work prioritized",
      "Call and text measurement plan documented",
    ],
  },
  {
    window: "Phase 2",
    title: "Momentum",
    body: "Use the baseline to improve service pages, mobile usability, and high-intent acquisition where the evidence supports it.",
    outcomes: [
      "Service and location pages published",
      "Mobile inquiry path tested",
      "High-intent ads tested if they fit",
      "Relevant links and mentions developed",
    ],
  },
  {
    window: "Phase 3",
    title: "Compounding",
    body: "Review the measured result, maintain useful authority work, and adjust the job mix within the shop's capacity.",
    outcomes: [
      "Ongoing authority work tied to core terms",
      "Weekly inquiry flow reviewed",
      "Targeting aligned with the approved job mix",
      "Opportunities separated from shop-marked outcomes",
    ],
  },
];

/* Questions shop owners actually ask — also the FAQPage structured data. */
export const frameworkFaqs = [
  {
    q: "What is the Auto Glass Marketing Framework?",
    a: "It's a four-stage diagnostic guide for organizing auto glass marketing: Invisible, Visible, Growing, and Dominant. A shop can resemble more than one stage. The framework uses current visibility, inquiry-path, and outcome evidence to choose a constraint to investigate next.",
  },
  {
    q: "How do I know which stage my shop is in?",
    a: "The free audit checks your Google Business Profile and local map rankings and can suggest where to look first. To confirm which stage fits and what to fix first, review the shop's calls, texts, form submissions, and recorded job outcomes alongside the visibility findings.",
  },
  {
    q: "How long does it take to move up a stage?",
    a: "It depends on the market, competition, starting evidence, and the work being tested, so the framework does not promise a timeline. Each phase should have a baseline and a review point before the next phase is judged.",
  },
  {
    q: "Why is this specific to auto glass instead of general local marketing?",
    a: "Because glass shops have specific service questions: insurance billing, repair versus replacement, calibration capability, mobile versus in-shop work, and safe scheduling. The framework keeps those questions visible instead of treating the shop like a generic local business.",
  },
  {
    q: "Do I have to buy every service to use the framework?",
    a: "No. The framework helps choose what to investigate next. A shop with weak visibility or broken measurement may need foundational work before paid traffic can be evaluated fairly, while another shop may already have enough evidence to test advertising.",
  },
];
