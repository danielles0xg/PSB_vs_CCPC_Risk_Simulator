// =============================================================================
// PSB vs CCPC Tax Data & Engine — Quebec, 2026 tax year
// =============================================================================
// All rates verified against CRA, Revenu Québec, and major-firm summaries
// (KPMG, BDO, EY, PwC). See SOURCES at the bottom of this file. Figures are
// for educational modelling only — not tax advice.
// =============================================================================

// ----- Corporate tax rates (Quebec, 2026) -----------------------------------
// CCPC active business income eligible for the Small Business Deduction (SBD):
//   Federal 9% + Quebec 3.2% = 12.2% combined on the first $500,000.
//   (Quebec announced a cut of its provincial SBD rate from 3.2% -> 2.2% for
//    tax years STARTING AFTER April 29, 2026, lowering the combined rate to
//    11.2%. We expose both so the user can pick their fiscal-year basis.)
export const RATES = {
  // Combined CCPC SBD rate (first $500k of active business income)
  ccpcSbdCombined_pre: 0.122, // 9% fed + 3.2% QC (tax years starting on/before Apr 29 2026)
  ccpcSbdCombined_post: 0.112, // 9% fed + 2.2% QC (tax years starting after Apr 29 2026)

  // General corporate rate (active income above $500k, or CCPC w/o SBD access)
  generalCombined: 0.265, // 15% fed + 11.5% QC

  // PSB rate: full federal rate (no general reduction) + 5% PSB surtax + QC general
  //   Federal: 38% basic - 10% abatement = 28%, + 5% PSB surtax = 33%
  //   Quebec general corporate rate: 11.5%  (no SBD, no reduction for PSB)
  //   Combined = 33% + 11.5% = 44.5%
  psbFederal: 0.33, // 28% + 5% surtax
  psbProvincialQC: 0.115,
  psbCombined: 0.445,

  // SBD business limit
  sbdLimit: 500000,

  // Personal-level context (top marginal, QC, 2026 — for the "money in your
  // pocket" comparison when income is ultimately drawn out). Indicative.
  topPersonalMarginalQC: 0.5375,
} as const;

export type FiscalYearBasis = "pre" | "post";

export function ccpcSbdRate(basis: FiscalYearBasis): number {
  return basis === "post" ? RATES.ccpcSbdCombined_post : RATES.ccpcSbdCombined_pre;
}

// ----- Deductible-expense categories ----------------------------------------
// Under ITA s.18(1)(p), a PSB may ONLY deduct a very narrow set of outlays.
// Everything an ordinary business routinely deducts is disallowed.
export interface ExpenseCategory {
  key: string;
  label: string;
  ccpcDeductible: boolean; // deductible for a normal CCPC (active business)
  psbDeductible: boolean; // deductible for a PSB under s.18(1)(p)
  note: string;
}

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  {
    key: "salary",
    label: "Salary / wages to the incorporated employee",
    ccpcDeductible: true,
    psbDeductible: true,
    note: "Permitted under s.18(1)(p)(i) — salary, wages, and benefits paid to the incorporated employee.",
  },
  {
    key: "benefits",
    label: "Employee benefits (CPP/QPP, EI, etc.)",
    ccpcDeductible: true,
    psbDeductible: true,
    note: "Employer-side benefits tied to the incorporated employee's remuneration are allowed.",
  },
  {
    key: "legalCollect",
    label: "Legal fees to collect receivables",
    ccpcDeductible: true,
    psbDeductible: true,
    note: "Permitted under s.18(1)(p)(iii) — legal expenses incurred to collect amounts owed for services.",
  },
  {
    key: "sellingCommissions",
    label: "Selling / commission expenses on contracts",
    ccpcDeductible: true,
    psbDeductible: true,
    note: "Permitted under s.18(1)(p)(ii) — amounts for selling property or negotiating contracts where the employee would have been entitled to deduct them as an employee.",
  },
  {
    key: "homeOffice",
    label: "Home office / rent",
    ccpcDeductible: true,
    psbDeductible: false,
    note: "Disallowed for a PSB — office rent and workspace costs are not in the s.18(1)(p) list.",
  },
  {
    key: "equipment",
    label: "Equipment & capital cost allowance (CCA)",
    ccpcDeductible: true,
    psbDeductible: false,
    note: "Disallowed — depreciation/CCA on computers, hardware, and equipment cannot be claimed by a PSB.",
  },
  {
    key: "software",
    label: "Software, SaaS & cloud subscriptions",
    ccpcDeductible: true,
    psbDeductible: false,
    note: "Disallowed — recurring tool/subscription costs are not deductible for a PSB.",
  },
  {
    key: "supplies",
    label: "Office supplies & consumables",
    ccpcDeductible: true,
    psbDeductible: false,
    note: "Disallowed — ordinary office supplies are outside the s.18(1)(p) list.",
  },
  {
    key: "professional",
    label: "Accounting & professional fees",
    ccpcDeductible: true,
    psbDeductible: false,
    note: "Disallowed (except legal fees to collect receivables). General accounting/professional fees are not deductible.",
  },
  {
    key: "advertising",
    label: "Advertising & marketing",
    ccpcDeductible: true,
    psbDeductible: false,
    note: "Disallowed — advertising and marketing spend cannot be deducted by a PSB.",
  },
  {
    key: "travel",
    label: "Travel & vehicle costs",
    ccpcDeductible: true,
    psbDeductible: false,
    note: "Disallowed — travel and vehicle costs beyond what an employee could claim are not deductible.",
  },
  {
    key: "meals",
    label: "Business meals & entertainment",
    ccpcDeductible: true,
    psbDeductible: false,
    note: "Disallowed — meals and entertainment cannot be deducted by a PSB.",
  },
  {
    key: "training",
    label: "Training, courses & memberships",
    ccpcDeductible: true,
    psbDeductible: false,
    note: "Disallowed — professional development and membership dues are outside the s.18(1)(p) list.",
  },
  {
    key: "insurance",
    label: "Business insurance",
    ccpcDeductible: true,
    psbDeductible: false,
    note: "Disallowed — liability/business insurance premiums cannot be deducted by a PSB.",
  },
  {
    key: "interest",
    label: "Interest & bank charges",
    ccpcDeductible: true,
    psbDeductible: false,
    note: "Disallowed — financing costs and bank charges are not in the s.18(1)(p) list.",
  },
];

// =============================================================================
// CRA / Revenu Québec four-factor PSB risk test
// =============================================================================
// The central question (ITA s.125(7)): would the incorporated employee
// reasonably be regarded as an officer/employee of the client BUT FOR the
// corporation? Courts and CRA weigh four factors, derived from Wiebe Door /
// 671122 Ontario Ltd. v. Sagaz: Control, Tools/Ownership, Financial Risk,
// and Opportunity for Profit (plus integration). Each answer pushes toward
// either "employee-like" (higher PSB risk) or "independent business"
// (lower PSB risk).

export type RiskDirection = "employee" | "business";

export interface ChecklistOption {
  value: string;
  label: string;
  // Risk weight: positive = points toward PSB/employee; negative = toward independent business.
  weight: number;
  direction: RiskDirection;
}

export interface ChecklistQuestion {
  id: string;
  factor: FactorKey;
  question: string;
  help: string;
  options: ChecklistOption[];
}

export type FactorKey = "control" | "tools" | "risk" | "profit" | "integration";

export interface Factor {
  key: FactorKey;
  label: string;
  blurb: string;
}

export const FACTORS: Factor[] = [
  {
    key: "control",
    label: "Control",
    blurb:
      "Who directs how, when and where the work is done? Employee-like control (set hours, supervision, direction) points toward PSB.",
  },
  {
    key: "tools",
    label: "Tools & Equipment",
    blurb:
      "Who provides and owns the tools and equipment used? Supplying your own significant tools points toward an independent business.",
  },
  {
    key: "risk",
    label: "Financial Risk",
    blurb:
      "Do you bear genuine financial risk (fixed costs, liability, unpaid rework)? Real risk points toward an independent business.",
  },
  {
    key: "profit",
    label: "Opportunity for Profit",
    blurb:
      "Can you increase profit through your own efficiency, pricing, or by serving multiple clients? Real upside points toward a business.",
  },
  {
    key: "integration",
    label: "Integration",
    blurb:
      "How integrated are you into the client's organization? Being embedded like a staff member points toward PSB.",
  },
];

export const QUESTIONS: ChecklistQuestion[] = [
  // ---- Control ----
  {
    id: "ctrl_hours",
    factor: "control",
    question: "Who sets your working hours and schedule?",
    help: "CRA looks at whether the payer dictates when work happens — a hallmark of employment.",
    options: [
      { value: "client", label: "The client sets fixed hours I must follow", weight: 3, direction: "employee" },
      { value: "mixed", label: "Core overlap hours, but I have flexibility", weight: 1, direction: "employee" },
      { value: "self", label: "I set my own hours entirely", weight: -3, direction: "business" },
    ],
  },
  {
    id: "ctrl_direction",
    factor: "control",
    question: "Who directs HOW the work is performed?",
    help: "Detailed supervision over method (vs. only specifying the deliverable) indicates employment.",
    options: [
      { value: "client", label: "Client supervises and directs my methods", weight: 3, direction: "employee" },
      { value: "deliverable", label: "Client defines the deliverable; I decide the method", weight: -2, direction: "business" },
      { value: "autonomous", label: "I work fully autonomously with my own process", weight: -3, direction: "business" },
    ],
  },
  {
    id: "ctrl_substitute",
    factor: "control",
    question: "Can you send a substitute or subcontract the work?",
    help: "A genuine right to subcontract/substitute is strong evidence of an independent business.",
    options: [
      { value: "no", label: "No — I must personally perform the work", weight: 2, direction: "employee" },
      { value: "approval", label: "Only with the client's prior approval", weight: 1, direction: "employee" },
      { value: "yes", label: "Yes — I can freely subcontract or substitute", weight: -3, direction: "business" },
    ],
  },
  // ---- Tools & equipment ----
  {
    id: "tools_provide",
    factor: "tools",
    question: "Who provides the primary tools and equipment?",
    help: "Supplying your own significant equipment supports independent-contractor status.",
    options: [
      { value: "client", label: "Client provides laptop, software, workspace", weight: 3, direction: "employee" },
      { value: "mixed", label: "A mix of client-supplied and my own", weight: 1, direction: "employee" },
      { value: "self", label: "I supply all my own equipment & licenses", weight: -3, direction: "business" },
    ],
  },
  {
    id: "tools_workspace",
    factor: "tools",
    question: "Where do you primarily work?",
    help: "Working from the client's premises like staff increases integration/PSB risk.",
    options: [
      { value: "client", label: "On-site at the client's premises", weight: 2, direction: "employee" },
      { value: "remote_client", label: "Remote, but on client-controlled systems", weight: 1, direction: "employee" },
      { value: "own", label: "My own premises / infrastructure", weight: -2, direction: "business" },
    ],
  },
  // ---- Financial risk ----
  {
    id: "risk_loss",
    factor: "risk",
    question: "Can you incur a loss on an engagement?",
    help: "Bearing the risk of loss (e.g., fixed-price overruns, unpaid rework) signals a business.",
    options: [
      { value: "no", label: "No — I'm paid for time regardless of outcome", weight: 3, direction: "employee" },
      { value: "some", label: "Some — I fix defects at my own cost", weight: -1, direction: "business" },
      { value: "yes", label: "Yes — fixed-price work where I can lose money", weight: -3, direction: "business" },
    ],
  },
  {
    id: "risk_costs",
    factor: "risk",
    question: "Do you carry meaningful ongoing business costs?",
    help: "Fixed overhead (insurance, tools, office, staff) independent of any one client supports business status.",
    options: [
      { value: "none", label: "Effectively none beyond my own labour", weight: 2, direction: "employee" },
      { value: "modest", label: "Modest recurring costs (tools, software)", weight: -1, direction: "business" },
      { value: "significant", label: "Significant overhead (insurance, office, staff)", weight: -3, direction: "business" },
    ],
  },
  {
    id: "risk_liability",
    factor: "risk",
    question: "Do you carry your own liability / E&O insurance?",
    help: "Carrying your own professional liability insurance is evidence you operate a business.",
    options: [
      { value: "no", label: "No — the client's coverage protects me", weight: 1, direction: "employee" },
      { value: "yes", label: "Yes — I hold my own liability/E&O policy", weight: -2, direction: "business" },
    ],
  },
  // ---- Opportunity for profit ----
  {
    id: "profit_efficiency",
    factor: "profit",
    question: "Can you increase profit through your own efficiency or pricing?",
    help: "The ability to profit from sound management (not just hours worked) indicates a business.",
    options: [
      { value: "no", label: "No — I'm paid a flat rate for my time", weight: 2, direction: "employee" },
      { value: "some", label: "Somewhat — value pricing on some work", weight: -1, direction: "business" },
      { value: "yes", label: "Yes — I profit from efficiency & deliverables", weight: -3, direction: "business" },
    ],
  },
  {
    id: "profit_clients",
    factor: "profit",
    question: "How many clients do you actively serve?",
    help: "A single dominant client is the classic PSB fact pattern; a diversified book signals a real business.",
    options: [
      { value: "one", label: "One client (or one provides ~90%+ of revenue)", weight: 3, direction: "employee" },
      { value: "few", label: "2–3 clients", weight: -1, direction: "business" },
      { value: "many", label: "Several clients / open to new business", weight: -3, direction: "business" },
    ],
  },
  {
    id: "profit_marketing",
    factor: "profit",
    question: "Do you market your services and seek new clients?",
    help: "Actively advertising, having a website, and pitching new work shows you carry on a business.",
    options: [
      { value: "no", label: "No — I rely on this one engagement", weight: 2, direction: "employee" },
      { value: "passive", label: "Occasionally / by referral only", weight: 0, direction: "employee" },
      { value: "active", label: "Yes — website, outreach, active pipeline", weight: -2, direction: "business" },
    ],
  },
  // ---- Integration ----
  {
    id: "integ_role",
    factor: "integration",
    question: "How embedded are you in the client's organization?",
    help: "If you'd look like a staff member to an outside observer, that's a strong PSB indicator.",
    options: [
      { value: "embedded", label: "Treated like staff (title, email, org chart, perks)", weight: 3, direction: "employee" },
      { value: "partial", label: "Some integration (internal tools, standups)", weight: 1, direction: "employee" },
      { value: "external", label: "Clearly external vendor relationship", weight: -3, direction: "business" },
    ],
  },
  {
    id: "integ_duration",
    factor: "integration",
    question: "What is the nature and duration of the engagement?",
    help: "Long, continuous, full-time engagement with one payer resembles employment.",
    options: [
      { value: "ongoing", label: "Open-ended, full-time, multi-year with one client", weight: 3, direction: "employee" },
      { value: "longproject", label: "Long but defined project(s)", weight: 0, direction: "employee" },
      { value: "discrete", label: "Discrete, time-boxed deliverables", weight: -2, direction: "business" },
    ],
  },
];

// ----- Scoring --------------------------------------------------------------
// We normalize the signed weight sum to a 0–100 "PSB risk" score.
export interface RiskResult {
  score: number; // 0-100 (higher = more PSB-like)
  band: "Unassessed" | "Low" | "Moderate" | "Elevated" | "High";
  rawScore: number;
  maxToward: number;
  maxAway: number;
  factorScores: Record<FactorKey, { raw: number; pct: number; answered: number; total: number }>;
  answeredCount: number;
  totalCount: number;
}

export function computeRisk(answers: Record<string, string>): RiskResult {
  let raw = 0;
  let maxToward = 0; // max possible "employee" points
  let maxAway = 0; // max possible (abs) "business" points

  const factorScores = {} as RiskResult["factorScores"];
  for (const f of FACTORS) {
    factorScores[f.key] = { raw: 0, pct: 0, answered: 0, total: 0 };
  }

  for (const q of QUESTIONS) {
    factorScores[q.factor].total += 1;
    const maxPos = Math.max(0, ...q.options.map((o) => o.weight));
    const maxNeg = Math.min(0, ...q.options.map((o) => o.weight));
    maxToward += maxPos;
    maxAway += Math.abs(maxNeg);

    const ans = answers[q.id];
    if (!ans) continue;
    const opt = q.options.find((o) => o.value === ans);
    if (!opt) continue;
    raw += opt.weight;
    factorScores[q.factor].raw += opt.weight;
    factorScores[q.factor].answered += 1;
  }

  // Map raw (range [-maxAway, +maxToward]) to 0-100.
  const span = maxToward + maxAway;
  const score = span > 0 ? Math.round(((raw + maxAway) / span) * 100) : 50;

  // Per-factor normalized percentage (0 = fully business-like, 100 = fully employee-like)
  for (const f of FACTORS) {
    const qs = QUESTIONS.filter((q) => q.factor === f.key);
    let fMaxTo = 0;
    let fMaxAway = 0;
    for (const q of qs) {
      fMaxTo += Math.max(0, ...q.options.map((o) => o.weight));
      fMaxAway += Math.abs(Math.min(0, ...q.options.map((o) => o.weight)));
    }
    const fSpan = fMaxTo + fMaxAway;
    factorScores[f.key].pct = fSpan > 0 ? Math.round(((factorScores[f.key].raw + fMaxAway) / fSpan) * 100) : 50;
  }

  const answeredCount = QUESTIONS.filter((q) => answers[q.id]).length;

  let band: RiskResult["band"] = "Low";
  if (answeredCount === 0) band = "Unassessed";
  else if (score >= 75) band = "High";
  else if (score >= 55) band = "Elevated";
  else if (score >= 38) band = "Moderate";

  return {
    score: answeredCount === 0 ? 0 : score,
    band,
    rawScore: raw,
    maxToward,
    maxAway,
    factorScores,
    answeredCount,
    totalCount: QUESTIONS.length,
  };
}

// ----- Tax calculation engine ----------------------------------------------
export interface TaxInputs {
  grossRevenue: number;
  // Deductible expenses by category key -> dollar amount
  expenses: Record<string, number>;
  fiscalBasis: FiscalYearBasis;
}

export interface ScenarioResult {
  label: string;
  deductibleExpenses: number;
  disallowedExpenses: number;
  taxableIncome: number;
  taxRate: number;
  corporateTax: number;
  afterTaxRetained: number; // revenue - deductible expenses - tax
  effectiveRateOnRevenue: number; // corporateTax / grossRevenue
}

export interface ComparisonResult {
  ccpc: ScenarioResult;
  psb: ScenarioResult;
  extraTax: number;
  lostDeductions: number;
  effectiveRateDeltaPts: number; // percentage points
}

function sumExpenses(
  expenses: Record<string, number>,
  filter: (c: ExpenseCategory) => boolean,
): number {
  return EXPENSE_CATEGORIES.filter(filter).reduce(
    (acc, c) => acc + (Number(expenses[c.key]) || 0),
    0,
  );
}

export function computeComparison(inputs: TaxInputs): ComparisonResult {
  const { grossRevenue, expenses, fiscalBasis } = inputs;
  const totalExpenses = sumExpenses(expenses, () => true);

  // ---- CCPC scenario: all expenses deductible; SBD rate up to $500k ----
  const ccpcDeductible = totalExpenses;
  const ccpcTaxable = Math.max(0, grossRevenue - ccpcDeductible);
  const sbdRate = ccpcSbdRate(fiscalBasis);
  const limit = RATES.sbdLimit;
  let ccpcTax: number;
  let ccpcBlendedRate: number;
  if (ccpcTaxable <= limit) {
    ccpcTax = ccpcTaxable * sbdRate;
    ccpcBlendedRate = sbdRate;
  } else {
    ccpcTax = limit * sbdRate + (ccpcTaxable - limit) * RATES.generalCombined;
    ccpcBlendedRate = ccpcTaxable > 0 ? ccpcTax / ccpcTaxable : sbdRate;
  }

  const ccpc: ScenarioResult = {
    label: "Standard CCPC",
    deductibleExpenses: ccpcDeductible,
    disallowedExpenses: 0,
    taxableIncome: ccpcTaxable,
    taxRate: ccpcBlendedRate,
    corporateTax: ccpcTax,
    afterTaxRetained: grossRevenue - ccpcDeductible - ccpcTax,
    effectiveRateOnRevenue: grossRevenue > 0 ? ccpcTax / grossRevenue : 0,
  };

  // ---- PSB scenario: only s.18(1)(p) expenses deductible; 44.5% flat ----
  const psbDeductible = sumExpenses(expenses, (c) => c.psbDeductible);
  const psbDisallowed = totalExpenses - psbDeductible;
  const psbTaxable = Math.max(0, grossRevenue - psbDeductible);
  const psbTax = psbTaxable * RATES.psbCombined;

  const psb: ScenarioResult = {
    label: "Reclassified as PSB",
    deductibleExpenses: psbDeductible,
    disallowedExpenses: psbDisallowed,
    taxableIncome: psbTaxable,
    taxRate: RATES.psbCombined,
    corporateTax: psbTax,
    afterTaxRetained: grossRevenue - psbDeductible - psbTax,
    effectiveRateOnRevenue: grossRevenue > 0 ? psbTax / grossRevenue : 0,
  };

  return {
    ccpc,
    psb,
    extraTax: psb.corporateTax - ccpc.corporateTax,
    lostDeductions: psbDisallowed,
    effectiveRateDeltaPts: (psb.effectiveRateOnRevenue - ccpc.effectiveRateOnRevenue) * 100,
  };
}

export const SOURCES = [
  {
    label: "Revenu Québec / Quebec Finance — Information Bulletin 2026-3 (SBD rate change)",
    url: "https://cdn-contenu.quebec.ca/cdn-contenu/adm/min/finances/publications-adm/Bulletins/EN/BULEN_2026-3.pdf",
  },
  {
    label: "CRA — Personal Services Business (tax implications & restricted deductions)",
    url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/corporations/corporation-income-tax-return/tax-implications-personal-services-business.html",
  },
  {
    label: "CRA — Factors to determine if a corporation carries on a PSB",
    url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/corporations/corporation-income-tax-return/tax-implications-personal-services-business/factors-psb.html",
  },
  {
    label: "CRA — Corporation tax rates (federal 9% SBD / 15% general / +5% PSB)",
    url: "https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/corporations/corporation-tax-rates.html",
  },
  {
    label: "KPMG — Quebec drops small business tax rate (3.2% → 2.2%)",
    url: "https://assets.kpmg.com/content/dam/kpmgsites/ca/pdf/tnf/2026/04/ca-quebec-drops-small-business-tax-rate.pdf.coredownload.inline.pdf",
  },
  {
    label: "BDO Canada — Incorporated workers, tax risk & the CRA PSB pilot (44.5% rate)",
    url: "https://www.bdo.ca/insights/psb-rules-case-study",
  },
];

// =============================================================================
// Liability / E&O / cyber insurance — context for the "risk_liability" question
// =============================================================================
// Why this is attached to the Financial Risk factor: carrying your OWN
// professional liability (E&O) and cyber cover is documented fixed overhead
// borne independently of any single client. It is concrete evidence you bear
// genuine business risk rather than relying on a client's coverage like an
// employee — which is exactly what the Wiebe Door / Sagaz "financial risk"
// factor weighs. In this tool it drives the −2 weight on "I hold my own
// liability/E&O policy" and supports the −3 "significant overhead" option.

// Short paragraphs rendered in the "why it matters" disclosure.
export const INSURANCE_PSB_NOTE: string[] = [
  "Carrying your own liability / E&O (errors & omissions) policy is one of the clearest signals that you operate a genuine business rather than being a disguised employee. The CRA and Revenu Québec weigh “financial risk” (from the Wiebe Door / 671122 Ontario Ltd. v. Sagaz tests): an employee is indemnified by the employer, whereas an independent contractor stands behind their own work and carries their own cover.",
  "It is also documented fixed overhead that exists independently of any one client — the same logic behind the “significant overhead” answer above. Premiums are paid whether or not you are on contract, which is the opposite of how an employee is treated.",
  "Practical effect in this assessment: holding your own policy scores −2 toward independent-business status here, and meaningful annual premiums reinforce the “significant overhead” (−3) answer. Beyond the PSB question, E&O and cyber cover protect you against negligence/defect claims and data-breach costs — exposures that are elevated for software and blockchain/crypto work.",
  "Note for blockchain / crypto contractors: digital-asset exposure is higher-risk, so premiums run higher and some insurers exclude crypto work or place it through specialty markets (e.g. Lloyd’s syndicates). Disclose the nature of your work when quoting.",
];

export interface InsuranceProvider {
  name: string;
  kind: string; // e.g. "Online brokerage", "Digital insurer", "Specialty broker"
  coverage: string; // coverage lines relevant to a tech/blockchain contractor
  quoteRange: string; // indicative annual premium, CAD
  focus: string; // who it best fits / Quebec & blockchain notes
  url: string;
}

// Indicative figures for a solo / small Quebec software-or-blockchain contractor.
// Premiums vary widely with revenue, limits, claims history, security posture and
// crypto/blockchain exposure — treat as ballpark, always get a real quote.
export const QUEBEC_INSURANCE_PROVIDERS: InsuranceProvider[] = [
  {
    name: "Zensurance",
    kind: "Online brokerage (50+ insurer panel)",
    coverage: "Tech E&O / professional liability, cyber, CGL — bundled “technology” package",
    quoteRange: "~$600/yr for E&O ($100K) + CGL ($1M); ~$1,000–$2,500/yr for fuller E&O + cyber",
    focus: "Fast online quotes across Canada incl. Québec; good first stop for IT/software solos.",
    url: "https://www.zensurance.com/technology-insurance",
  },
  {
    name: "APOLLO Insurance",
    kind: "Digital insurer (instant bind)",
    coverage: "Professional liability (E&O), cyber, general liability for small business / tech",
    quoteRange: "~$600–$5,000/yr depending on revenue & risk",
    focus: "Quote and buy online in minutes; convenient for low-complexity contractors.",
    url: "https://apollocover.com/business-insurance/professional-liability-insurance",
  },
  {
    name: "Foxquilt",
    kind: "Canadian small-business insurer (online)",
    coverage: "Professional liability (E&O) + CGL packages for consultants / tech",
    quoteRange: "~$500–$1,500/yr for a solo consultant (E&O + CGL)",
    focus: "Self-serve packages aimed at independent professionals and micro-businesses.",
    url: "https://www.foxquilt.com/",
  },
  {
    name: "Coalition",
    kind: "Cyber specialist (active insurer)",
    coverage: "Cyber liability + crypto / crime cover, with active risk monitoring",
    quoteRange: "~$1,000–$3,000+/yr for cyber (small tech); higher with crypto exposure",
    focus: "Strong cyber + cryptocurrency angle — relevant if you handle keys, wallets or client data.",
    url: "https://www.coalitioninc.com/en-ca/industry/cryptocurrency",
  },
  {
    name: "BFL Canada",
    kind: "National commercial broker (HQ Montréal)",
    coverage: "Tech E&O, cyber and specialty placements (incl. blockchain / digital assets)",
    quoteRange: "Quoted per risk — typically $2,500/yr and up for crypto-exposed work",
    focus: "Québec-based broker with access to Lloyd’s / specialty markets for harder crypto risks.",
    url: "https://www.bflcanada.ca/cyber-risk/",
  },
  {
    name: "Lussier Dale Parizeau",
    kind: "Independent Québec broker",
    coverage: "Business / professional liability and commercial lines for Québec SMEs",
    quoteRange: "Quoted per risk (broker-placed)",
    focus: "Large Québec broker with French-language local service; good for bundled business cover.",
    url: "https://www.lussier.co/en/business-insurance",
  },
];
