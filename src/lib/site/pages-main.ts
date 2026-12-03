import type { PageDef, Section } from "./types";

const DEMO = { label: "Get a demo", href: "/demo" };
const CTA: Section = { t: "cta" };
const CAPTURE_INPUTS = ["360° cameras", "Drone imagery", "Laser scans", "Phone photos", "Schedule CSV", "Zones & levels", "BIM exports", "Excel & Primavera exports", "Weekly capture routines"];

export const MAIN_PAGES: PageDef[] = [
  { path: "/", title: "Construction progress intelligence", description: "ProgressProof compares site captures with your schedule and design so you can see what's really built, catch delays early and prove progress.",
    sections: [
      { t: "hero", variant: "home", tag: "SEE. PROVE. DELIVER.", title: "Progress intelligence to power your whole operation.", body: "The proof layer for construction. ProgressProof compares what is on site with what is on your schedule and design, so leaders get the facts they need to deliver on time.", ctas: [DEMO, { label: "Start free", href: "/signup", variant: "outline" }] },
      { t: "strip", tag: "New", strong: "Announcing ProgressProof Enterprise.", text: "A single measurement standard across every project, from the job site to the boardroom.", href: "/product/enterprise", label: "Learn more" },
      { t: "logos", title: "Works with the way you already capture and plan", items: CAPTURE_INPUTS },
      { t: "heading", text: "Meet the construction progress platform." },
      { t: "textMedia", tag: "Data", title: "Know sooner.", body: ["Find out what's really happening across your portfolio. Get a verified, consistent view of actual progress against plan on every project."], cta: { label: "See the product", href: "/product" }, mock: "scan" },
      { t: "textMedia", tag: "Insight", title: "Act faster.", body: ["Stay ahead of risk. Use objective data to spot at-risk projects early and step in before small issues grow into major delays."], cta: { label: "Learn more", href: "/solutions/delay-risk-mitigation" }, mock: "forecast", reverse: true },
      { t: "textMedia", tag: "Action", title: "Outperform.", body: ["Benchmark performance across your portfolio, strengthen accountability and tighten execution so you deliver more consistently and more profitably at scale."], cta: DEMO, mock: "benchmark" },
      { t: "heading", text: "How leaders are taking control with progress intelligence." },
      { t: "feedback", items: [
        { quote: "Having one record of what is built, and when, ends the arguments before they start.", who: "Senior project manager, general contractor", mock: "site" },
        { quote: "We see which jobs need us this week instead of finding out at the month-end review.", who: "Head of delivery, developer", mock: "portfolio" },
        { quote: "Weekly capture takes a morning. The forecast has already paid for that morning.", who: "Project director, fit-out contractor", mock: "forecast" } ] },
      { t: "feedback", items: [
        { quote: "Our pay applications now point at dated captures instead of opinions.", who: "Commercial manager, main contractor", mock: "timeline" },
        { quote: "Every project is measured the same way. That alone changed our portfolio meetings.", who: "VP operations, owner-operator", mock: "benchmark" },
        { quote: "Trades finally see their own progress, which makes conversations easier.", who: "Site superintendent", mock: "trades" } ] },
      { t: "heading", text: "Delivering proven results." },
      { t: "textMedia", tag: "Why it matters", title: "Reduce the cost of late discovery.", body: ["Teams that review progress against plan every week and act on forecast risk can recover time that would otherwise be lost. The sample chart illustrates how earlier action shortens delay.", "Your own numbers will differ. ProgressProof measures them project by project, so you can see the effect for yourself."], mock: "delay" },
      { t: "heading", level: 3, text: "See what progress intelligence can do for you." },
      { t: "audience", items: [
        { title: "Executives", body: "Portfolio-wide visibility to reduce delays, protect margin and improve control.", href: "/solutions/executives" },
        { title: "Owners", body: "Manage risk before it escalates, hold stakeholders accountable and keep projects on track.", href: "/solutions/owners" },
        { title: "Project teams", body: "See progress and risk clearly so you deliver on time and on budget.", href: "/solutions/project-teams" },
        { title: "CM services", body: "Objective data stakeholders trust, supporting unbiased reporting and faster decisions.", href: "/solutions/cm-services" } ] },
      { t: "featuresColumns", title: "Progress intelligence from the site to the boardroom.", groups: [
        { label: "For companies", items: [
          { icon: "chart", title: "Full portfolio risk management", body: "A bird's-eye view of risk and opportunity across every project. Measure each job the same way, compare them on one screen and step in early when one starts to slip." },
          { icon: "layers", title: "Benchmarking and planning", body: "Find what good looks like and repeat it. Benchmark projects against each other, and check each new plan against your own historical pace before work starts." },
          { icon: "calendar", title: "Schedule validation", body: "Test whether a schedule is realistic by comparing planned pace with what your teams have actually achieved before." },
          { icon: "handshake", title: "Fewer disputes, stronger partnerships", body: "Ground commercial conversations in measured progress so cash flow and claims start from the same shared facts." },
          { icon: "shield", title: "Governance and control", body: "See every build in one place, with standardised data across the portfolio ready for reporting and analysis." } ] },
        { label: "For projects", items: [
          { icon: "doc", title: "Complete site documentation", body: "A true record of what was built and when, even if the model is incomplete. Defensible documentation if questions or disputes arise." },
          { icon: "bolt", title: "Delay risk detection", body: "Use forecasting to flag at-risk activities weeks in advance, so you can adjust pace, move resources and stay on track." },
          { icon: "cart", title: "Subcontractor and trade management", body: "Select and manage trades using objective performance data rather than impressions." },
          { icon: "helmet", title: "Workforce visibility", body: "Know which trades are on site, where they're working and how resources are deployed, without manual logs." },
          { icon: "search", title: "Deviation detection", body: "Catch errors and unfinished installations as they happen, with the context to understand what went wrong." } ] } ] },
      { t: "heading", level: 3, size: "md", text: "We support almost every type of project." },
      { t: "platformCards", items: [
        { title: "Data centers", body: "Accelerate time-to-capacity and protect margin.", href: "/solutions/data-centers", seed: 1 },
        { title: "Commercial", body: "Deliver on time, on budget and keep raising the bar.", href: "/solutions/commercial", seed: 2 },
        { title: "Multifamily", body: "Deliver new homes without delays or surprises.", href: "/solutions/multifamily", seed: 3 } ] },
      { t: "platformCards", items: [
        { title: "Healthcare", body: "Build like lives depend on it.", href: "/solutions/healthcare", seed: 4 },
        { title: "Industrial", body: "Get production online, on time.", href: "/solutions/industrial", seed: 5 },
        { title: "Education", body: "Build spaces communities can rely on.", href: "/solutions/education", seed: 6 } ] },
      { t: "heading", text: "The highest level of service." },
      { t: "featuresVertical", items: [
        { icon: "people", title: "Hands-on onboarding", body: "Experts with construction experience work with your teams to set up projects and build capture routines that stick." },
        { icon: "helmet", title: "On-site support", body: "On major projects we can work alongside your team to make sure the platform delivers value in the first weeks." },
        { icon: "handshake", title: "Ongoing partnership", body: "Regular guidance and tuning to help you manage change and get more out of your data over time." } ] },
      { t: "textMedia", level: 3, title: "From data to decisive action.", body: ["Bring your schedule, site captures and design information into one coordinated system.", "Turn fragmented updates into clear priorities, aligned teams and measurable performance improvement across your portfolio."], cta: DEMO, mock: "integrations" },
      { t: "related", title: "Resources for construction leaders.", items: ["progress-benchmarks-playbook", "introducing-progressproof-enterprise", "scenario-commercial-fitout"] },
      CTA,
    ] },

  { path: "/product", title: "ProgressProof Core", description: "Turn site captures, your schedule and your design into verified progress, delay forecasts and a record of what was built.",
    sections: [
      { t: "hero", variant: "product", tag: "ProgressProof", crumbs: [{ label: "Home", href: "/" }, { label: "Product" }], title: "Turn construction into a predictable, efficient machine.", ctas: [DEMO, { label: "Read our vision", href: "/construction-intelligence-platform", variant: "outline" }] },
      { t: "textMedia", tag: "Objective data", title: "Get accurate, timely site data on your desk.", body: ["Track progress down to the activity and zone, with verified data from your captures. Replace “he said, she said” with a dated record."], mock: "scan", ratio: "50-50" },
      { t: "textMedia", tag: "Next-gen forecasting", title: "Predict and prevent delays.", body: ["ProgressProof forecasts delays from your actual pace. See which activities are likely to slip weeks ahead so you can reallocate resources and hold the date."], mock: "forecast", reverse: true, ratio: "50-50" },
      { t: "textMedia", tag: "Designed for growth", title: "Outcompete the market and improve with every project.", body: ["Build data-driven controls and routines that make every project better than the last."], mock: "benchmark", ratio: "50-50" },
      { t: "quote", quote: "The capture routine is simple. The clarity it gives us in the weekly meeting is the real change.", who: "Project manager, general contractor" },
      { t: "tabs", title: "How it works.", items: [
        { title: "Capture", body: "Upload site photos, 360° captures, drone imagery or scans. Do it yourself or use a managed capture partner.", cta: { label: "Learn more", href: "/product/capture-services" }, mock: "capture" },
        { title: "Analysis", body: "AI compares each capture with your schedule's scope and reports what looks installed, in progress or not started, with a confidence rating.", mock: "explorer" },
        { title: "Intelligence", body: "Get progress against plan, a delay forecast and a deviation log, so decisions rest on current facts.", mock: "forecast" } ] },
      { t: "heading", text: "Delivering value throughout your project." },
      { t: "textMedia", tag: "Early-stage construction", level: 3, title: "Groundworks and utilities.", body: ["Track excavation, drainage and utility runs from aerial and ground-level captures. Compare each stage with the plan and the schedule so early delays don't compound."], mock: "site", ratio: "50-50" },
      { t: "textMedia", tag: "Structure", level: 3, title: "Superstructure.", body: ["Keep pace with the fastest phase of the build. Follow pours, steel and floors as they rise, and compare every capture against planned dates."], mock: "timeline", reverse: true, ratio: "50-50" },
      { t: "textMedia", tag: "Fit-out", level: 3, title: "Interiors.", body: ["Track partitions, services, ceilings and finishes zone by zone. See what's ready for the next trade and what is holding it up."], mock: "explorer", ratio: "50-50" },
      { t: "heading", text: "Capabilities that drive results." },
      { t: "featuresCards", items: [
        { title: "See at-a-glance progress", body: "A holistic view of project status at any moment.", mock: "scan" },
        { title: "Prevent delays", body: "Predict schedule risk early so teams intervene before delivery is hit.", mock: "forecast" },
        { title: "Explore your site from anywhere", body: "Detailed records of what was built when.", mock: "explorer" },
        { title: "Manage trades", body: "Improve trade collaboration with granular data.", mock: "trades" } ] },
      { t: "textMedia", title: "Integrate ProgressProof into any workflow.", body: ["Bring schedules, design information and site captures from the tools you already use.", "Import schedules from CSV today and consolidate progress alongside your commercial and operational reporting."], cta: DEMO, mock: "integrations", ratio: "50-50" },
      { t: "security", title: "Securing your data.", body: "Every account is protected by authenticated sessions and database-level access rules, so your projects are visible only to you and your team.", badges: ["Row-level security on every table", "Private storage for site captures", "Encrypted in transit (TLS)", "Email verification and password recovery"] },
      { t: "faq", title: "Frequently asked questions.", items: [
        { q: "How long does set-up take?", a: "Most teams create a project, import a schedule and upload their first captures in an afternoon. A managed onboarding is available on larger plans." },
        { q: "How many projects can I track?", a: "That depends on your plan, from one project on the free trial to fifty on Scale. See the pricing page for the limits." },
        { q: "Is it only for project teams?", a: "No. Project teams, executives, owners and construction-management consultants all use the same underlying record in different views." },
        { q: "When do I see value?", a: "As soon as your first captures are analysed. The value compounds as you build up history to forecast and benchmark against." },
        { q: "What types of project does it support?", a: "Commercial, data center, industrial, healthcare, multifamily, education and aviation projects, plus mixed use." },
        { q: "How quickly are captures analysed?", a: "Analyses run on demand and typically return within a minute, depending on image size and queue." },
        { q: "What captures can I use?", a: "Site photos and 360° stills today. Drone and scan-derived imagery can be uploaded as images." } ] },
      { t: "related", title: "Dig into more about ProgressProof.", items: ["guide-to-construction-data", "why-structured-site-data-matters", "scenario-commercial-fitout"] },
      CTA,
    ] },

  { path: "/product/enterprise", title: "ProgressProof Enterprise", description: "The progress backbone for businesses that build: one measurement standard, one portfolio view.",
    sections: [
      { t: "hero", variant: "product", tag: "ProgressProof Enterprise", crumbs: [{ label: "Home", href: "/" }, { label: "Product", href: "/product" }, { label: "ProgressProof Enterprise" }], title: "The progress backbone for businesses that build.", ctas: [DEMO, { label: "Read our vision", href: "/construction-intelligence-platform", variant: "outline" }] },
      { t: "principles", title: "One source of truth.", items: [
        { title: "Owners", body: "Scale with control. Protect committed dates, govern the programme and improve with every build." },
        { title: "Contractors", body: "Commit, run and align on objective data. Know what to promise, who to build with and where to step in." } ] },
      { t: "textMedia", tag: "Commit", level: 3, title: "Back every commitment with facts.", body: ["Schedules, prices and partners are your biggest commitments, yet they often rest on thin data. Validate schedules against your own proven pace and pick partners on their track record."], mock: "schedule", ratio: "50-50" },
      { t: "textMedia", tag: "Run", level: 3, title: "Monitor and protect every delivery date.", body: ["Leaders often hear about a slipping job only when someone escalates. See your whole portfolio in one place, every project measured the same way, and step in early."], mock: "portfolio", reverse: true, ratio: "50-50" },
      { t: "textMedia", tag: "Align", level: 3, title: "Stronger commercial decisions with better partnerships.", body: ["Owners, contractors and trades start from the same objective data, so commercial conversations begin with shared facts rather than competing claims."], mock: "boardroom", ratio: "50-50" },
      { t: "textMedia", tag: "Improve", level: 3, title: "Make each build better than the last.", body: ["Turn the experience of every project into an advantage for the next. Keep a shared record of performance, delays and root causes across the portfolio."], mock: "benchmark", reverse: true, ratio: "50-50" },
      { t: "tabs", title: "Built for everyone who answers for delivery.", items: [
        { title: "Run the business on numbers you can trust", body: "Decide which projects to take on, what to promise your board and where to step in, on one objective view.", mock: "boardroom" },
        { title: "Know which jobs need you", body: "Consistent measurement across every project flags the jobs that are falling behind.", mock: "portfolio" },
        { title: "Build realistic schedules from the start", body: "Validate every schedule against your own production rates and rank activities by risk.", mock: "schedule" },
        { title: "One verified record behind every report", body: "Drill from the whole programme to a single activity and feed the data into your reporting.", mock: "report" } ] },
      { t: "heading", text: "Enterprise capabilities that drive results." },
      { t: "featuresCards", items: [
        { title: "See your whole portfolio at a glance", body: "Monitor how the portfolio performs, week by week.", mock: "portfolio" },
        { title: "Compare every project side by side", body: "Progress vs plan, weeks ahead or behind, activities at risk.", mock: "benchmark" },
        { title: "Catch unrealistic schedules early", body: "Rate every activity against your own track record before ground is broken.", mock: "schedule" },
        { title: "Find what's driving performance", body: "Break performance down by region, project type or activity.", mock: "risk" } ] },
      { t: "faq", title: "Frequently asked questions.", items: [
        { q: "Who is Enterprise for?", a: "Anyone accountable for delivery across multiple projects: owners governing a capital programme, or contractors running several builds." },
        { q: "How is it different from using ProgressProof on one project?", a: "Core gives you data on a project. Enterprise measures every project the same way and combines them into one portfolio view with comparison and benchmarking." },
        { q: "Can we roll it out gradually?", a: "Yes. Start with a few projects and add more. Each added project strengthens your internal benchmarks." },
        { q: "How much work is needed from our team?", a: "Little. Projects need a schedule and a capture routine, then analysis and reporting are automatic." },
        { q: "Does it replace our project controls system?", a: "No, it feeds it with objective progress data that is hard to produce by hand." } ] },
      { t: "related", title: "Dig into more about ProgressProof.", items: ["progress-benchmarks-playbook", "introducing-progressproof-enterprise", "scenario-commercial-fitout"] },
      CTA,
    ] },

  { path: "/product/capture-services", title: "Capture services", description: "Managed site capture so your team can focus on delivery.",
    sections: [
      { t: "hero", variant: "product", tag: "Capture services", crumbs: [{ label: "Home", href: "/" }, { label: "Product", href: "/product" }, { label: "Capture services" }], title: "Site capture, handled for you.", body: "Hand off the weekly capture routine to a trained partner, or run it yourself. Either way, the data lands in the same place.", ctas: [DEMO] },
      { t: "textMedia", tag: "Managed", level: 3, title: "A routine that doesn't depend on a busy site team.", body: ["We agree a capture route per level, a day of the week and a hand-off. Captures arrive tagged by location and date, ready for analysis."], mock: "capture", ratio: "50-50" },
      { t: "featuresVertical", items: [
        { icon: "camera", title: "Consistent routes", body: "The same viewpoints every week, so changes are easy to compare." },
        { icon: "clock", title: "Predictable cadence", body: "A fixed day each week keeps data fresh without disrupting trades." },
        { icon: "shield", title: "You own the data", body: "Everything is stored in your private workspace and exportable." } ] },
      { t: "form", kind: "contact", title: "Join the capture services waitlist", body: "Managed capture is in preview. Tell us about your projects and we'll be in touch." },
      CTA,
    ] },

  { path: "/progressproof-field", title: "ProgressProof Field", description: "Field-to-office intelligence: workforce visibility, logistics and safety in one app.",
    sections: [
      { t: "hero", variant: "product", tag: "ProgressProof Field", crumbs: [{ label: "Home", href: "/" }, { label: "ProgressProof Field" }], title: "Field-to-office intelligence for every crew.", ctas: [{ label: "Get a demo", href: "/demo" }] },
      { t: "featuresVertical", items: [
        { kicker: "Productivity intelligence", icon: "chart", title: "See trades on site and what they're delivering", body: "Capture attendance and where crews are working without manual logs. Combine it with progress data to see how labour relates to output.", link: { label: "ProgressProof Core", href: "/product", variant: "outline" } },
        { kicker: "Improved safety", icon: "helmet", title: "Focus on running the job, not paperwork", body: "Hazard reporting lives alongside deliveries and permits, so safety becomes part of the daily workflow." },
        { kicker: "Clear comms", icon: "people", title: "One channel for all site communication", body: "Orientations, access control, hoist booking and site-wide alerts in a single place." } ] },
      { t: "quote", quote: "Everything the crews need on site is in one place, and the office finally sees what is happening in real time.", who: "Operations director, contractor" },
      { t: "tabs", title: "How it works.", items: [
        { title: "Enroll workers", body: "Workers scan a QR code and complete orientations on their own phone.", mock: "workforce" },
        { title: "Set up zones", body: "Define levels and areas so attendance can be recorded per zone.", mock: "explorer" },
        { title: "Digitise workflows", body: "Book deliveries, request hoists and report hazards from one app.", mock: "site" },
        { title: "Workforce insights", body: "See who's on site, where they're working and how resources are deployed.", mock: "trades" },
        { title: "Productivity insights", body: "Combine labour and progress data to understand output gaps and act early.", mock: "benchmark" } ] },
      { t: "heading", text: "Coming soon: the integrated ProgressProof Field app", sub: "Pre-registration is open now. Be among the first to see it.", },
      { t: "faq", title: "Frequently asked questions.", items: [
        { q: "Is ProgressProof Field available today?", a: "It is in development. Register your interest and we'll invite you to the pilot." },
        { q: "Does it track people off site?", a: "No. The design principle is that location is only relevant while a worker is active on the job site." },
        { q: "Will workers actually use it?", a: "We focus on utility first: booking, permits and safety tasks that help the crew do the job." },
        { q: "Can it work with ProgressProof Core?", a: "Yes. Combining workforce and progress data is the main reason to use both." } ] },
      { t: "form", kind: "contact", title: "Register for the Field pilot", body: "Tell us about your site and we'll reach out when pilot slots open." },
      CTA,
    ] },

  { path: "/construction-intelligence-platform", title: "Our vision: construction intelligence", description: "Technology that truly understands construction.",
    sections: [
      { t: "hero", variant: "product", tag: "The vision", title: "Welcome to a world built on construction intelligence.", sub: "Finally, technology that understands construction.", ctas: [DEMO] },
      { t: "textMedia", tag: "The solution", title: "Putting operational excellence within reach.", body: ["Construction has lacked a consistent, current picture of what's actually built. When progress is objective and shared, planning improves, partnerships improve and delivery becomes predictable."], mock: "boardroom", ratio: "50-50" },
      { t: "textMedia", tag: "The evolution", title: "The journey ahead.", body: ["From verified progress today, to forecasting, benchmarking and eventually recommendations that help teams decide what to do next. Each step builds on the one before."], mock: "forecast", reverse: true, ratio: "50-50" },
      { t: "heading", level: 3, text: "Intelligence that drives real-world outcomes." },
      { t: "feedback", items: [
        { quote: "A shared record of progress is the foundation for every other improvement.", who: "Director of innovation, contractor", mock: "timeline" },
        { quote: "We want decisions to start from facts, not from who spoke last.", who: "Head of project controls, developer", mock: "report" },
        { quote: "Forecasts only matter when teams trust the underlying data.", who: "Programme manager", mock: "forecast" } ] },
      { t: "heading", level: 3, text: "Learn how construction intelligence applies to your projects." },
      { t: "audience", items: [
        { title: "Executives", body: "Portfolio visibility and control.", href: "/solutions/executives" },
        { title: "Owners", body: "Risk management and accountability.", href: "/solutions/owners" },
        { title: "Project teams", body: "Progress and risk, clearly.", href: "/solutions/project-teams" },
        { title: "CM services", body: "Objective data stakeholders trust.", href: "/solutions/cm-services" } ] },
      { t: "related", title: "Further reading.", items: ["scenario-commercial-fitout", "pay-for-whats-built", "why-structured-site-data-matters"] },
      CTA,
    ] },

  { path: "/pricing", title: "Pricing", description: "Simple plans for teams tracking construction progress. Start free, upgrade when you're ready.",
    sections: [
      { t: "hero", variant: "about", tag: "Pricing", title: "Plans that scale with your projects.", body: "Start free on one project. Upgrade for more projects, captures and analyses.", ctas: [{ label: "Start free", href: "/signup" }] },
      { t: "pricing" },
      { t: "faq", title: "Billing questions.", items: [
        { q: "How do I pay?", a: "Choose a plan and complete checkout on Selar. Once your payment is confirmed your plan is activated on your account." },
        { q: "How long does activation take?", a: "Payments are confirmed by our team, usually within one business day. You'll see the status in Billing." },
        { q: "What counts as an analysis?", a: "One AI comparison of a capture against your schedule scope. Limits reset each calendar month." },
        { q: "Can I change or cancel my plan?", a: "Yes. Contact us from the Billing page and we'll update your plan." },
        { q: "Do you offer enterprise terms?", a: "Yes. For portfolios beyond fifty projects or custom onboarding, contact us." } ] },
      CTA,
    ] },
];
