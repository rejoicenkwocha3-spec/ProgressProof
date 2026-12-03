import type { PageDef } from "./types";
import { byKind, resourceHref } from "./resources";

const CTA = { t: "cta" } as const;
const cards = (kinds: Parameters<typeof byKind>[0]) => byKind(kinds).map((r) => ({ tag: r.category, title: r.title, body: r.excerpt, href: resourceHref(r), seed: r.seed }));

export const COMPANY_PAGES: PageDef[] = [
  { path: "/about-us", title: "About us", description: "We help construction teams prove what's built and deliver what's promised.",
    sections: [
      { t: "hero", variant: "about", tag: "About ProgressProof", title: "Let's level up construction.", body: "We're building the proof layer for construction: a shared, objective record of what has actually been built." },
      { t: "heading", level: 3, text: "ProgressProof at a glance." },
      { t: "stats", items: [{ value: "1 record", label: "of progress shared by owners, contractors and trades." }, { value: "3 steps", label: "from capture to analysis to decision." }, { value: "Weekly", label: "rhythm that keeps plans honest." }] },
      { t: "principles", title: "How we work.", items: [
        { title: "Objective first", body: "Opinions have their place, but progress should start from evidence." },
        { title: "Built for the site", body: "If it slows a superintendent down, we redesign it." },
        { title: "Open about limits", body: "We tell you what the analysis can and can't see." },
        { title: "Your data is yours", body: "Private by default, exportable on request." } ] },
      { t: "heading", level: 3, text: "Scaling construction intelligence worldwide.", sub: "ProgressProof is a remote-first team supporting projects across time zones." },
      { t: "cards", items: [
        { tag: "Americas", title: "North America", body: "Support for contractors and owners across the US and Canada.", href: "/contact-us", seed: 21 },
        { tag: "EMEA", title: "Europe, Middle East & Africa", body: "Programmes in the UK, EU, Gulf and Africa.", href: "/contact-us", seed: 22 },
        { tag: "APAC", title: "Asia-Pacific", body: "Growing coverage across Australia and Asia.", href: "/contact-us", seed: 23 } ] },
      CTA,
    ] },
  { path: "/careers", title: "Careers", description: "Join the team rewriting the rules of construction.",
    sections: [
      { t: "hero", variant: "about", tag: "Careers", title: "Be part of the team rewriting the rules of construction.", ctas: [{ label: "Introduce yourself", href: "#apply" }] },
      { t: "featuresVertical", title: "Who we are.", items: [
        { icon: "helmet", title: "Close to the site", body: "We talk to people who build for a living, every week." },
        { icon: "bolt", title: "Ship fast, learn faster", body: "Small team, short feedback loops, real customers." },
        { icon: "people", title: "Remote-first", body: "Work where you do your best work, with a regular rhythm together." } ] },
      { t: "heading", text: "Perks & benefits." },
      { t: "featuresVertical", items: [
        { icon: "clock", title: "Flexible hours", body: "Own your schedule and your outcomes." },
        { icon: "layers", title: "Learning budget", body: "Books, courses and conferences." },
        { icon: "handshake", title: "Ownership", body: "Meaningful scope from day one." } ] },
      { t: "heading", text: "Open positions." , sub: "There are no open roles listed right now. We're always glad to meet people who care about construction technology." },
      { t: "form", kind: "contact", title: "Introduce yourself", body: "Tell us what you'd like to work on and share a link to your work. We read everything." },
      CTA,
    ] },
  { path: "/contact-us", title: "Contact us", description: "Questions? We're here to help.",
    sections: [
      { t: "hero", variant: "form", tag: "Contact us", title: "Questions? We're here to help." },
      { t: "form", kind: "contact", title: "Send us a message", body: "Tell us about your projects or ask anything about the platform. We reply within one business day." },
    ] },
  { path: "/demo", title: "Get a demo", description: "Book a demo of ProgressProof.",
    sections: [
      { t: "hero", variant: "form", tag: "Get a demo", title: "Discover progress intelligence.", sub: "Book a demo today" },
      { t: "form", kind: "demo", title: "See ProgressProof on a project like yours", body: "A 30-minute walkthrough tailored to your project type, using your questions." },
      { t: "heading", text: "Why ProgressProof?" },
      { t: "featuresVertical", items: [
        { icon: "search", title: "Know what's really built", body: "A verified record of progress against your schedule." },
        { icon: "bolt", title: "Act before it's late", body: "Forecasts that flag risk weeks ahead." },
        { icon: "doc", title: "Prove it", body: "Dated evidence for reports, payments and disputes." } ] },
      { t: "quote", quote: "The demo showed us in twenty minutes what our weekly report takes two days to piece together.", who: "Project director, contractor" },
    ] },
  { path: "/case-studies", title: "Project scenarios", description: "Illustrative scenarios showing how teams use progress intelligence.",
    sections: [
      { t: "hero", variant: "about", tag: "Scenarios", title: "How teams put progress intelligence to work.", body: "Illustrative walkthroughs by project type. These are examples, not customer results." },
      { t: "cards", items: cards(["scenario"]) },
      CTA,
    ] },
  { path: "/blog", title: "Blog", description: "Articles on construction progress, schedules and data.",
    sections: [
      { t: "hero", variant: "about", tag: "Blog", title: "Ideas for builders who run on data." },
      { t: "cards", items: cards(["blog"]) },
      CTA,
    ] },
  { path: "/newsroom", title: "Newsroom", description: "News and announcements from ProgressProof.",
    sections: [
      { t: "hero", variant: "about", tag: "Newsroom", title: "What's new at ProgressProof." },
      { t: "cards", items: cards(["news"]) },
      CTA,
    ] },
  { path: "/resources", title: "Resource center", description: "Whitepapers, webinars and articles.",
    sections: [
      { t: "hero", variant: "about", tag: "Resource center", title: "Resources for construction leaders." },
      { t: "cards", items: cards(["whitepaper", "webinar", "blog"]) },
      CTA,
    ] },
  { path: "/resources/whitepaper", title: "Whitepapers", description: "In-depth guides on construction data.",
    sections: [
      { t: "hero", variant: "about", tag: "Whitepapers", title: "Guides for building a data-driven operation." },
      { t: "cards", items: cards(["whitepaper"]) }, CTA,
    ] },
  { path: "/resources/webinar", title: "Webinars", description: "Live and on-demand sessions.",
    sections: [
      { t: "hero", variant: "about", tag: "Webinars", title: "Sessions to sharpen your delivery rhythm." },
      { t: "cards", items: cards(["webinar"]) }, CTA,
    ] },
  { path: "/lab", title: "Insights Lab", description: "Research notes on construction progress data.",
    sections: [
      { t: "hero", variant: "about", tag: "Insights Lab", title: "The ProgressProof Insights Lab.", body: "Practical research and playbooks on measuring and improving construction delivery." },
      { t: "principles", title: "Our intelligence pillars.", items: [
        { title: "Insights", body: "What the data says about how projects really run." },
        { title: "Metrics", body: "Clear definitions for the numbers that matter." },
        { title: "Benchmarks", body: "How to build comparisons you can trust." },
        { title: "Playbooks", body: "Step-by-step guides you can apply next week." } ] },
      { t: "form", kind: "newsletter", title: "Get regular data briefings", body: "Research and playbooks, delivered occasionally and never noisy." },
      { t: "heading", level: 3, text: "Latest from the Lab." },
      { t: "cards", items: cards(["whitepaper", "blog"]).slice(0, 3) },
      CTA,
    ] },
  { path: "/privacy-policy", title: "Privacy policy", description: "How ProgressProof handles your data.",
    sections: [
      { t: "hero", variant: "form", title: "Privacy policy" },
      { t: "prose", blocks: [
        { p: ["This policy explains what information ProgressProof collects, why we collect it and the choices you have. It is a plain-language summary and should be reviewed by counsel before launch."] },
        { h: "Information we collect", p: ["Account details such as your name and email address, the projects, schedules and site captures you upload, usage information such as the number of analyses you run, and messages you send us through our forms."] },
        { h: "How we use it", p: ["To provide and secure the service, to run analyses you request, to manage billing and to respond to you. We do not sell personal information."] },
        { h: "AI processing", p: ["When you request an analysis, the selected capture and relevant schedule details are sent to our AI provider to generate the result. They are not used by us for advertising."] },
        { h: "Storage and security", p: ["Data is stored with our infrastructure provider and protected by authentication and row-level access rules. Site captures are held in private storage."] },
        { h: "Your choices", p: ["You can request export or deletion of your data at any time by contacting us."] } ] },
    ] },
  { path: "/cookie-notice", title: "Cookie notice", description: "How ProgressProof uses cookies.",
    sections: [
      { t: "hero", variant: "form", title: "Cookie notice" },
      { t: "prose", blocks: [
        { p: ["ProgressProof uses only the cookies needed to keep you signed in and to protect your session. We do not use advertising cookies."] },
        { h: "Essential cookies", p: ["Authentication cookies store your session so you stay signed in between visits. They are required for the app to work."] },
        { h: "Managing cookies", p: ["You can clear cookies in your browser at any time. You will be signed out as a result."] } ] },
    ] },
];
