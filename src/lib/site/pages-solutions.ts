import type { PageDef, Section } from "./types";
import type { MockKind } from "@/components/Mock";

const DEMO = { label: "Get a demo", href: "/demo" };
type Block = [string, string, MockKind];
const crumbs = (label: string) => [{ label: "Home", href: "/" }, { label: "Solutions" }, { label }];

function useCase(slug: string, title: string, lead: string, blocks: Block[], related: string[]): PageDef {
  return { path: `/solutions/${slug}`, title, description: lead,
    sections: [
      { t: "hero", variant: "solutions", crumbs: crumbs(title), title: title + ".", body: lead, ctas: [DEMO, { label: "Start free", href: "/signup", variant: "outline" }], mock: blocks[0][2] },
      ...blocks.map(([h, p, mock], i): Section => ({ t: "textMedia", level: 3, title: h, body: [p], mock, reverse: i % 2 === 1, ratio: "50-50" })),
      { t: "heading", text: "Related reading." },
      { t: "related", title: " ", items: related },
      { t: "cta" },
    ] };
}

function role(slug: string, title: string, lead: string, blocks: Block[], cards: Block[], related: string[]): PageDef {
  return { path: `/solutions/${slug}`, title, description: lead,
    sections: [
      { t: "hero", variant: "solutions", crumbs: crumbs(title), title: lead, ctas: [DEMO], mock: blocks[0][2] },
      ...blocks.map(([h, p, mock], i): Section => ({ t: "textMedia", title: h, body: [p], mock, reverse: i % 2 === 1, ratio: "50-50" })),
      { t: "quote", quote: "One record of progress, trusted by everyone around the table.", who: `${title.replace(/s$/, "")} lead` },
      { t: "heading", level: 3, text: "Intelligence to address every challenge." },
      { t: "featuresCards", items: cards.map(([t, b, m]) => ({ title: t, body: b, mock: m })) },
      { t: "heading", level: 3, size: "md", text: "Further reading." },
      { t: "related", title: " ", items: related },
      { t: "cta" },
    ] };
}

function project(slug: string, title: string, tagline: string, stats: [string, string][], cards: Block[], uses: [string, string][], related: string[]): PageDef {
  return { path: `/solutions/${slug}`, title: `ProgressProof for ${title.toLowerCase()}`, description: tagline,
    sections: [
      { t: "hero", variant: "solutions", crumbs: crumbs(title), title: `ProgressProof for ${title.toLowerCase()}.`, sub: tagline, ctas: [DEMO, { label: "Start free", href: "/signup", variant: "outline" }], mock: "site" },
      { t: "logos", title: "Built around what these projects need", items: uses.map(([t]) => t).concat(["Weekly capture", "Forecasting", "Documentation"]) },
      { t: "stats", dark: true, title: "What to measure on every job.", items: stats.map(([value, label]) => ({ value, label })), note: "Reference metrics for the project type, not customer results." },
      { t: "heading", level: 3, text: "Intelligence to address every challenge." },
      { t: "featuresCards", items: cards.map(([t, b, m]) => ({ title: t, body: b, mock: m })) },
      { t: "heading", level: 3, text: `Top use cases for ${title.toLowerCase()}.` },
      { t: "featuresVertical", items: uses.map(([t, b], i) => ({ icon: (["bolt", "cart", "doc"] as const)[i % 3], title: t, body: b })) },
      { t: "heading", level: 3, size: "md", text: "Further reading." },
      { t: "related", title: " ", items: related },
      { t: "cta" },
    ] };
}

const REL_A = ["progress-benchmarks-playbook", "introducing-progressproof-enterprise", "scenario-commercial-fitout"];
const REL_B = ["why-structured-site-data-matters", "pay-for-whats-built", "strengthening-trade-partnerships"];

export const SOLUTION_PAGES: PageDef[] = [
  useCase("risk-management", "Portfolio risk management", "See risk and opportunity across every project, measured the same way, and step in before a job starts to slip.", [
    ["One screen for every project.", "Compare progress against plan, weeks ahead or behind, and activities at risk across the whole portfolio.", "portfolio"],
    ["Escalate on evidence, not anecdote.", "Risk scores come from actual pace versus plan, so reviews focus on the jobs that need attention.", "risk"],
    ["Learn what drives delay.", "Break down slippage by project type, region or trade and fix the pattern, not just the project.", "benchmark"] ], REL_A),
  useCase("scheduling", "Schedule validation", "Check a schedule is realistic before work starts by comparing planned pace with what your teams have actually done.", [
    ["Find the schedules that won't hold.", "Rate every activity against your historical production rates and rank those most likely to overrun.", "schedule"],
    ["See how long the work really takes.", "Replace guesswork durations with observed ones from your own projects.", "benchmark"],
    ["Choose partners on track record.", "Use measured trade performance to inform who you commit to next.", "trades"] ], REL_A),
  useCase("governance", "Business governance", "Standardise how progress is measured and reported so every project answers to the same yardstick.", [
    ["Common standards, scaled.", "One definition of progress across teams, regions and contractors.", "report"],
    ["Control from one place.", "A single portfolio view with drill-down to zones and activities.", "portfolio"],
    ["Audit-ready records.", "Dated captures and analyses give you a defensible trail for every claim.", "timeline"] ], REL_A),
  useCase("trade-management", "Trade management", "Manage contractors and trades on objective site performance rather than impressions.", [
    ["Measure each trade fairly.", "See installed progress by trade, zone and week, against what was planned.", "trades"],
    ["Sequence handovers with confidence.", "Know which areas are genuinely ready for the next trade.", "explorer"],
    ["Back up conversations with data.", "Share the same record with trades so discussions start from agreed facts.", "timeline"] ], REL_B),
  useCase("delay-risk-mitigation", "Delay risk mitigation", "Forecast slippage weeks ahead and give teams time to act.", [
    ["Forecasts built from actual pace.", "Your observed rate of progress projects each activity's finish.", "forecast"],
    ["Prioritise by risk.", "Focus attention where a slip would move the delivery date.", "risk"],
    ["Close the loop.", "Track whether interventions worked and learn for the next project.", "benchmark"] ], REL_A),
  useCase("deviation-detection", "Deviation detection", "Catch errors and unfinished work as they happen, with the context to resolve them quickly.", [
    ["Flag what doesn't match.", "AI highlights work that appears missing, incomplete or different from scope.", "scan"],
    ["Keep a deviation log.", "Every flag is stored with its capture, location and status.", "risk"],
    ["Resolve with context.", "Teams see the evidence and can assign and close issues.", "timeline"] ], REL_B),
  useCase("site-documentation", "Site documentation", "A true record of what was built and when, ready for questions, handovers and disputes.", [
    ["Everything dated and located.", "Captures are tagged to project, zone and date automatically.", "timeline"],
    ["Find any moment in seconds.", "Browse by zone and week to see the state of work at any time.", "explorer"],
    ["Defensible by design.", "Retain a consistent, tamper-evident record for claims and handover.", "report"] ], REL_B),
  useCase("progress-reporting", "Progress reporting", "Generate consistent progress reports from the same record, without rebuilding spreadsheets every week.", [
    ["Weekly reports in minutes.", "Percent complete, variance and risk compiled from verified analyses.", "report"],
    ["The same numbers for everyone.", "Owners, contractors and consultants read one version of progress.", "portfolio"],
    ["Trends, not snapshots.", "See pace over time and whether you're recovering or drifting.", "forecast"] ], REL_B),
  useCase("payment-applications", "Payment applications", "Support payment applications with dated evidence of installed work.", [
    ["Pay for what's built.", "Tie percent complete to installed quantities and dated captures.", "report"],
    ["Fewer disputes.", "Reviewers see the same evidence you used, so approvals are quicker.", "timeline"],
    ["Cleaner cash flow.", "Faster agreement on progress means faster payment.", "benchmark"] ], REL_B),

  role("project-teams", "Project teams", "See progress and risk clearly so you deliver on time and on budget.", [
    ["Know where you really are.", "Weekly progress against plan, by zone and trade.", "scan"],
    ["Spot trouble early.", "Forecast flags activities likely to slip while you can still act.", "forecast"],
    ["Keep a clean record.", "Dated captures and a deviation log that settle questions fast.", "timeline"] ],
    [["See progress at a glance", "Planned versus actual, always current.", "scan"], ["Prevent delays", "Forecasts that point to the next problem.", "forecast"], ["Manage trades", "Granular progress by trade.", "trades"], ["Document everything", "A record of what was built when.", "timeline"]], REL_B),
  role("executives", "Executives", "Intelligence to power your entire business.", [
    ["Create common, scalable standards.", "Measure every project the same way, whoever delivers it.", "report"],
    ["Manage your portfolio from one place.", "See which jobs need you this week.", "portfolio"],
    ["Continually improve and optimise.", "Use history to set realistic targets and spot patterns.", "benchmark"] ],
    [["Complete portfolio visibility", "Every project, one measure.", "portfolio"], ["Track completed quantities", "Installed work, verified.", "explorer"], ["Forecast delays", "Weeks of warning.", "forecast"], ["Compare baseline and build", "Planned versus actual schedules.", "schedule"]], REL_A),
  role("owners", "Owners", "Manage risk before it escalates and keep every stakeholder accountable.", [
    ["Protect your committed dates.", "Independent progress data on every contractor's work.", "risk"],
    ["Hold everyone to one standard.", "Compare contractors and markets on the same measure.", "benchmark"],
    ["Verify before you pay.", "Check applications against dated evidence.", "report"] ],
    [["Independent view", "Progress you didn't have to ask for.", "portfolio"], ["Early warnings", "Risk flagged before it's escalated.", "risk"], ["Contractor comparison", "Like for like.", "trades"], ["Clear records", "Support for approvals and claims.", "timeline"]], REL_A),
  role("cm-services", "Construction management services", "Objective data stakeholders can trust, supporting unbiased reporting and faster decisions.", [
    ["Report with confidence.", "Evidence behind every percent complete.", "report"],
    ["Be the neutral record.", "Owners and contractors see the same facts.", "timeline"],
    ["Scale your oversight.", "Cover more projects without more site walks.", "portfolio"] ],
    [["Unbiased reporting", "Backed by dated captures.", "report"], ["Faster approvals", "Evidence reviewers can check.", "timeline"], ["Portfolio oversight", "Many projects, one view.", "portfolio"], ["Issue tracking", "Deviations with context.", "risk"]], REL_B),

  project("data-centers", "Data centers", "Build at the speed of technology.", [["Weekly", "Installed quantity per hall against plan."], ["Per hall", "Pace compared with the previous hall."], ["Daily", "Critical gear and containment status."]],
    [["Track repeatable halls", "Compare each hall with the last.", "benchmark"], ["Forecast critical path", "Flag electrical and mechanical risks early.", "forecast"], ["Document for commissioning", "Records ready for handover.", "timeline"], ["Manage trades", "See who's holding the sequence.", "trades"]],
    [["Schedule risk detection", "Spot slips in critical-path installs before they move energisation."], ["Trade management", "Compare crews across halls and sites."], ["Detailed site documentation", "Keep a precise record for commissioning and warranty."]], ["data-center-schedule-risk", ...REL_A.slice(0, 2)]),
  project("industrial", "Industrial", "Get production online, on time.", [["Weekly", "Structure, envelope and equipment progress."], ["Per line", "Install and commissioning readiness."], ["Milestones", "Production-critical dates tracked."]],
    [["Track the critical path", "Equipment, utilities and structure in one plan.", "schedule"], ["Forecast ramp-up", "Know when lines can start.", "forecast"], ["Verify installs", "Compare as-built with scope.", "scan"], ["Coordinate trades", "Keep specialist crews in sequence.", "trades"]],
    [["Equipment installation tracking", "Follow heavy installs against the plan."], ["Utility readiness", "Know when power, air and water are ready."], ["Commissioning records", "Evidence for startup and handover."]], REL_A),
  project("healthcare", "Healthcare", "Build like lives depend on it.", [["Per room", "Readiness for inspection."], ["Weekly", "Services and finishes progress."], ["Per phase", "Operational handover status."]],
    [["Zone-level tracking", "Know which rooms are truly complete.", "explorer"], ["Inspection readiness", "Book inspectors when work is ready.", "report"], ["Deviation log", "Capture and close issues quickly.", "risk"], ["Full record", "Documentation for compliance.", "timeline"]],
    [["Inspection sequencing", "Line up inspections with confidence."], ["Infection-control zones", "Track enclosed work area by area."], ["Handover documentation", "A complete, dated record."]], ["scenario-healthcare-wing", ...REL_B.slice(0, 2)]),
  project("commercial", "Commercial", "Deliver on time, on budget and keep raising the bar.", [["Weekly", "Floor-by-floor progress."], ["Per tenant", "Fit-out readiness."], ["Monthly", "Pay application evidence."]],
    [["Floor-by-floor progress", "See what's done on every level.", "explorer"], ["Fit-out forecasting", "Know tenant handover dates early.", "forecast"], ["Trade performance", "Compare trades across floors.", "trades"], ["Pay application support", "Dated evidence.", "report"]],
    [["Tenant handover tracking", "Keep fit-out dates credible."], ["Trade sequencing", "Prevent stacking and idle time."], ["Progress reports", "Weekly numbers everyone trusts."]], ["scenario-commercial-fitout", ...REL_B.slice(0, 2)]),
  project("multifamily", "Multifamily", "Deliver new homes without delays or surprises.", [["Per unit", "Rough-in and finish status."], ["Weekly", "Floor and building progress."], ["Per corridor", "Common-area completion."]],
    [["Unit-level tracking", "Repeatable units, comparable pace.", "explorer"], ["Corridor and common areas", "Document completion for payments.", "timeline"], ["Trade flow", "Keep crews moving unit to unit.", "trades"], ["Forecast move-in", "Predict handover dates.", "forecast"]],
    [["Unit completion tracking", "See which units are ready for the next trade."], ["Pay application evidence", "Support draws with dated captures."], ["Punch-list management", "Track and close defects."]], ["scenario-multifamily-corridors", ...REL_B.slice(0, 2)]),
  project("education", "Education", "Build spaces that communities can rely on.", [["Weekly", "Building and site progress."], ["Per phase", "Occupancy-critical milestones."], ["Seasonal", "Summer-window readiness."]],
    [["Protect the term start", "Forecast against immovable dates.", "forecast"], ["Phase tracking", "Keep phased works on plan.", "schedule"], ["Clear reporting", "Updates for boards and stakeholders.", "report"], ["Site record", "Documentation for handover.", "timeline"]],
    [["Summer-window delivery", "Hold the date schools depend on."], ["Phased occupancy", "Track each phase separately."], ["Stakeholder reporting", "Plain-language progress for governors and boards."]], REL_A),
  project("airports", "Airports", "Deliver complex works around live operations.", [["Per zone", "Airside and landside progress."], ["Night works", "Possession utilisation."], ["Weekly", "Systems and fit-out status."]],
    [["Zone-based tracking", "Progress by terminal, pier and apron.", "explorer"], ["Possession planning", "Use limited windows well.", "schedule"], ["Systems readiness", "Know when baggage and security systems are ready.", "risk"], ["Operational records", "Evidence for authorities.", "timeline"]],
    [["Possession utilisation", "See how much planned work each window delivers."], ["Systems commissioning", "Track installs ahead of trials."], ["Regulatory documentation", "Keep an auditable record."]], REL_A),
];
