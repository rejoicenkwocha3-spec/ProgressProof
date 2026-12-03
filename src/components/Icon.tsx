import type { IconName } from "@/lib/site/types";

const P: Record<IconName, string> = {
  chart: "M4 36V14m10 22V6m10 30V20m10 16V10M2 38h36",
  calendar: "M5 9h30v26H5zM5 17h30M12 4v9m16-9v9M12 24h4m4 0h4m4 0h2M12 30h4m4 0h4",
  people: "M14 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm-10 20c0-8 4-12 10-12s10 4 10 12M28 16a5 5 0 1 0 0-10m2 20c4 1 6 5 6 10",
  shield: "M20 3 6 8v12c0 9 6 15 14 17 8-2 14-8 14-17V8L20 3Zm-6 17 5 5 8-9",
  doc: "M9 4h18l6 6v26H9zM27 4v7h6M14 18h14M14 24h14M14 30h9",
  helmet: "M6 28a14 14 0 0 1 28 0M3 28h34v5H3zM20 10v8M14 14v6m12-6v6",
  search: "M17 29a12 12 0 1 0 0-24 12 12 0 0 0 0 24Zm9-3 11 11M11 17h12M17 11v12",
  target: "M20 36a16 16 0 1 0 0-32 16 16 0 0 0 0 32Zm0-9a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 2v6m0 24v6M2 20h6m24 0h6",
  cart: "M3 10h6l4 18h20l3-12H11M16 35a2 2 0 1 0 0 .1M30 35a2 2 0 1 0 0 .1M16 4l4 6 4-6",
  building: "M6 36V8l14-4 14 4v28M3 36h34M13 14h4m6 0h4M13 21h4m6 0h4M13 28h4m6 0h4",
  bolt: "M22 3 8 22h10l-3 15 17-21H21l1-13Z",
  layers: "m20 4 16 8-16 8-16-8 16-8Zm-16 14 16 8 16-8M4 25l16 8 16-8",
  camera: "M4 12h8l3-5h10l3 5h8v22H4zM20 29a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z",
  clock: "M20 36a16 16 0 1 0 0-32 16 16 0 0 0 0 32Zm0-26v10l7 4",
  handshake: "M3 17l9-7 8 4 8-4 9 7-6 7-4-3-6 8-5-4-3 3-6-7ZM13 23l4 4",
  wrench: "M26 6a9 9 0 0 0-8 12L5 31l4 4 13-13a9 9 0 0 0 12-8l-6 3-4-4 2-7Z",
};

export function Icon({ name, size = 40, className = "text-accent" }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" strokeLinejoin="miter" className={className} aria-hidden="true">
      <path d={P[name]} />
    </svg>
  );
}
