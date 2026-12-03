export type NavGroup = { label: string; sections: { heading?: string; links: { label: string; href: string; note?: string }[] }[] };

export const NAV: NavGroup[] = [
  { label: "Product", sections: [{ links: [
    { label: "ProgressProof Enterprise", href: "/product/enterprise", note: "Portfolio-wide control" },
    { label: "ProgressProof Core", href: "/product", note: "Progress from site captures" },
    { label: "ProgressProof Field", href: "/progressproof-field", note: "Workforce & logistics" },
    { label: "Capture services", href: "/product/capture-services", note: "Managed site capture" },
    { label: "Construction intelligence", href: "/construction-intelligence-platform", note: "Our vision" },
  ] }] },
  { label: "Solutions", sections: [
    { heading: "By use case", links: [
      { label: "Portfolio risk management", href: "/solutions/risk-management" },
      { label: "Schedule validation", href: "/solutions/scheduling" },
      { label: "Business governance", href: "/solutions/governance" },
      { label: "Trade management", href: "/solutions/trade-management" },
      { label: "Delay risk mitigation", href: "/solutions/delay-risk-mitigation" },
      { label: "Deviation detection", href: "/solutions/deviation-detection" },
      { label: "Site documentation", href: "/solutions/site-documentation" },
      { label: "Progress reporting", href: "/solutions/progress-reporting" },
      { label: "Payment applications", href: "/solutions/payment-applications" },
    ] },
    { heading: "By role", links: [
      { label: "Project teams", href: "/solutions/project-teams" },
      { label: "Executives", href: "/solutions/executives" },
      { label: "Owners", href: "/solutions/owners" },
      { label: "Construction management services", href: "/solutions/cm-services" },
    ] },
    { heading: "By project type", links: [
      { label: "Data centers", href: "/solutions/data-centers" },
      { label: "Industrial", href: "/solutions/industrial" },
      { label: "Healthcare", href: "/solutions/healthcare" },
      { label: "Commercial", href: "/solutions/commercial" },
      { label: "Multifamily", href: "/solutions/multifamily" },
      { label: "Education", href: "/solutions/education" },
      { label: "Airports", href: "/solutions/airports" },
    ] },
  ] },
  { label: "Pricing", sections: [{ links: [{ label: "Plans & pricing", href: "/pricing" }] }] },
  { label: "Resources", sections: [{ links: [
    { label: "Resource center", href: "/resources" },
    { label: "Whitepapers", href: "/resources/whitepaper" },
    { label: "Webinars", href: "/resources/webinar" },
    { label: "Project scenarios", href: "/case-studies" },
    { label: "Newsroom", href: "/newsroom" },
    { label: "Blog", href: "/blog" },
    { label: "Insights Lab", href: "/lab" },
  ] }] },
  { label: "Company", sections: [{ links: [
    { label: "About us", href: "/about-us" },
    { label: "Careers", href: "/careers" },
    { label: "Contact us", href: "/contact-us" },
  ] }] },
];

export const FOOTER_COLS: { title: string; links: { label: string; href: string }[] }[] = [
  { title: "Product", links: NAV[0].sections[0].links.map(({ label, href }) => ({ label, href })).concat([{ label: "Pricing", href: "/pricing" }]) },
  { title: "Use cases", links: NAV[1].sections[0].links },
  { title: "Roles & projects", links: [...NAV[1].sections[1].links, ...NAV[1].sections[2].links.slice(0, 4)] },
  { title: "Resources", links: NAV[3].sections[0].links },
  { title: "Company", links: [...NAV[4].sections[0].links, { label: "Book a demo", href: "/demo" }, { label: "Privacy policy", href: "/privacy-policy" }, { label: "Cookie notice", href: "/cookie-notice" }] },
];
