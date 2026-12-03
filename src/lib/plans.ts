export type PlanId = "free" | "starter" | "growth" | "scale";

export type Plan = {
  id: PlanId; name: string; price: number; blurb: string; link: string | null;
  limits: { projects: number; captures: number; analyses: number };
  features: string[]; highlight?: boolean;
};

// Payment links are supplied via env so they can change without a code edit; defaults are the links provided for launch.
export const PLANS: Plan[] = [
  { id: "free", name: "Free trial", price: 0, blurb: "Explore the workflow on one small project.", link: null,
    limits: { projects: 1, captures: 10, analyses: 3 },
    features: ["1 project", "10 site captures", "3 AI analyses", "Schedule CSV import", "Progress dashboard"] },
  { id: "starter", name: "Starter", price: 47, blurb: "For a single team tracking a handful of projects.",
    link: process.env.NEXT_PUBLIC_PAYMENT_LINK_STARTER || "https://selar.com/47plan?currency=USD",
    limits: { projects: 3, captures: 150, analyses: 60 },
    features: ["3 projects", "150 site captures / month", "60 AI analyses / month", "Delay-risk forecast", "Deviation log", "PDF-ready progress reports"] },
  { id: "growth", name: "Growth", price: 57, blurb: "For active contractors running many zones and trades.", highlight: true,
    link: process.env.NEXT_PUBLIC_PAYMENT_LINK_GROWTH || "https://selar.com/57plan?currency=USD",
    limits: { projects: 10, captures: 500, analyses: 200 },
    features: ["10 projects", "500 site captures / month", "200 AI analyses / month", "Everything in Starter", "Trade performance view", "Priority processing"] },
  { id: "scale", name: "Scale", price: 97, blurb: "For portfolios that need one standard across every job.",
    link: process.env.NEXT_PUBLIC_PAYMENT_LINK_SCALE || "https://selar.com/97plan?currency=USD",
    limits: { projects: 50, captures: 2500, analyses: 1000 },
    features: ["50 projects", "2,500 site captures / month", "1,000 AI analyses / month", "Everything in Growth", "Portfolio benchmarking", "Dedicated onboarding"] },
];

export const planById = (id: string | null | undefined) => PLANS.find((p) => p.id === id) ?? PLANS[0];
