import type { ReactNode } from "react";

export type MockKind =
  | "scan" | "portfolio" | "forecast" | "schedule" | "explorer" | "trades" | "benchmark"
  | "delay" | "integrations" | "capture" | "timeline" | "report" | "workforce" | "risk" | "boardroom" | "site";

const LIME = "#e5f100";
const INDIGO = "#6b57ff";
const SOFT = "#aa9ff5";

function Frame({ children, dark = true, className = "" }: { children: ReactNode; dark?: boolean; className?: string }) {
  return (
    <div className={`relative w-full overflow-hidden ${dark ? "bg-[#303030]" : "bg-[#ebebeb]"} ${className}`} style={{ aspectRatio: "4 / 3.2" }}>
      {children}
    </div>
  );
}

/** Wireframe building site scene (original artwork). */
export function SiteScene({ seed = 0, grid = true, className = "" }: { seed?: number; grid?: boolean; className?: string }) {
  const cols = 8 + (seed % 3);
  return (
    <svg viewBox="0 0 800 640" preserveAspectRatio="xMidYMid slice" className={`absolute inset-0 h-full w-full ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`sky${seed}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a4a4a" /><stop offset="1" stopColor="#2a2a2a" />
        </linearGradient>
      </defs>
      <rect width="800" height="640" fill={`url(#sky${seed})`} />
      {/* ceiling services */}
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={-20} y={40 + i * 26 + (seed % 2) * 6} width={840} height={10 + (i % 2) * 6} fill="#5b5b5b" transform={`rotate(${-4 + i * 0.5} 400 120)`} opacity={0.55 + i * 0.07} />
      ))}
      {/* floor slab */}
      <polygon points="0,470 800,420 800,640 0,640" fill="#3a3a3a" />
      {[...Array(14)].map((_, i) => (
        <line key={i} x1={i * 60} y1={640} x2={400 + (i - 7) * 18} y2={440} stroke="#4a4a4a" strokeWidth="1" />
      ))}
      {/* stud wall frame */}
      {[...Array(cols)].map((_, i) => (
        <rect key={i} x={250 + i * 52} y={190 - i * 2} width={7} height={290 + i * 2} fill="#8a8a8a" opacity=".85" />
      ))}
      <rect x="250" y="190" width={cols * 52 + 6} height="8" fill="#9a9a9a" />
      <rect x="250" y="466" width={cols * 52 + 6} height="8" fill="#9a9a9a" />
      {/* board stack */}
      <rect x="560" y="440" width="190" height="34" fill="#cfcfcf" /><rect x="565" y="474" width="180" height="26" fill="#bdbdbd" />
      {grid && (
        <g stroke={LIME} strokeWidth="2.2" fill={LIME} fillOpacity=".12" opacity=".95">
          {[...Array(cols - 1)].map((_, i) => [...Array(5)].map((__, j) => (
            <rect key={`${i}-${j}`} x={262 + i * 52} y={204 + j * 54} width={42} height={46} />
          )))}
        </g>
      )}
    </svg>
  );
}

function Gauge({ actual = 64, planned = 77 }: { actual?: number; planned?: number }) {
  const r = 70, c = Math.PI * r;
  return (
    <div className="rounded-lg bg-black/55 p-5 backdrop-blur-sm text-white w-[260px]">
      <div className="flex items-center gap-2 text-[11px] tracking-[0.12em] uppercase text-white/80 border-b border-white/25 pb-3">
        <span className="inline-block h-3.5 w-3.5 border border-accent" /> Actual progress
      </div>
      <svg viewBox="0 0 180 110" className="mx-auto mt-3 w-[200px]">
        <path d="M20 95a70 70 0 0 1 140 0" fill="none" stroke="#9a9a9a" strokeWidth="14" strokeLinecap="round" />
        <path d="M20 95a70 70 0 0 1 140 0" fill="none" stroke={INDIGO} strokeWidth="14" strokeLinecap="round" strokeDasharray={`${(c * actual) / 100} ${c}`} />
        <text x="90" y="86" textAnchor="middle" fill="#fff" fontSize="36" fontFamily="var(--font-display)">{actual}%</text>
      </svg>
      <p className="text-center text-sm -mt-1 text-white/90">Planned: {planned}%</p>
    </div>
  );
}

const ROWS = [
  ["Harbour Tower", 71, 78, "-1.2w"], ["Northgate DC-2", 58, 52, "+0.8w"], ["Elm Street Lofts", 83, 85, "-0.3w"],
  ["St. Mary's Wing B", 44, 61, "-3.1w"], ["Riverside Plant", 92, 90, "+0.4w"], ["Kingsway Retail", 27, 33, "-0.9w"],
];

export function Mock({ kind, className = "" }: { kind: MockKind; className?: string }) {
  switch (kind) {
    case "scan":
    case "site":
      return (
        <Frame className={className}>
          <SiteScene seed={kind === "scan" ? 1 : 2} />
          {kind === "scan" && <div className="absolute left-[6%] bottom-[5%]"><Gauge /></div>}
        </Frame>
      );
    case "portfolio":
      return (
        <Frame dark={false} className={className}>
          <div className="absolute inset-0 p-5 sm:p-7 text-ink">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.12em] text-grey"><span>Portfolio · all projects</span><span>Week 31</span></div>
            <div className="mt-4 space-y-3">
              {ROWS.map(([n, a, p, d]) => (
                <div key={n as string} className="bg-white rounded-md px-4 py-3 shadow-sm">
                  <div className="flex justify-between text-sm"><span className="font-medium">{n}</span><span className={String(d).startsWith("-") ? "text-[#c0392b]" : "text-[#2f8f4e]"}>{d}</span></div>
                  <div className="relative mt-2 h-2 rounded bg-mist">
                    <div className="absolute inset-y-0 left-0 rounded bg-indigo" style={{ width: `${a}%` }} />
                    <div className="absolute -top-1 h-4 w-0.5 bg-ink" style={{ left: `${p}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Frame>
      );
    case "forecast":
      return (
        <Frame dark={false} className={className}>
          <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full p-5" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => <line key={i} x1="30" x2="390" y1={40 + i * 60} y2={40 + i * 60} stroke="#d4d4d4" />)}
            <polyline points="30,270 110,220 190,170 270,120 390,60" fill="none" stroke="#292929" strokeWidth="3" strokeDasharray="6 6" />
            <polyline points="30,270 110,230 190,195 270,175 330,160 390,150" fill="none" stroke={INDIGO} strokeWidth="4" />
            <rect x="270" y="110" width="120" height="70" fill={LIME} opacity=".35" />
            <circle cx="270" cy="175" r="7" fill={INDIGO} /><circle cx="330" cy="160" r="7" fill="#c0392b" />
            <text x="388" y="100" textAnchor="end" fontSize="12" fill="#292929">3 activities at risk</text>
            <text x="34" y="30" fontSize="11" fill="#797979">Planned (dashed) vs forecast (solid)</text>
          </svg>
        </Frame>
      );
    case "schedule":
      return (
        <Frame dark={false} className={className}>
          <div className="absolute inset-0 p-6 space-y-2.5 text-xs text-ink">
            {[["Frame partitions", 5, 38, 0], ["Rough-in MEP", 20, 40, 1], ["Board & tape", 38, 30, 2], ["Ceiling grid", 50, 28, 0], ["Finishes", 62, 34, 1], ["Commission", 78, 20, 2]].map(([n, s, w, t]) => (
              <div key={n as string} className="flex items-center gap-3">
                <span className="w-28 shrink-0 truncate">{n}</span>
                <div className="relative h-5 flex-1 bg-white rounded-sm">
                  <div className="absolute inset-y-0 rounded-sm" style={{ left: `${s}%`, width: `${w}%`, background: [INDIGO, SOFT, LIME][t as number] }} />
                  {t === 2 && <span className="absolute -top-1 right-2 text-[#c0392b] font-medium">risk</span>}
                </div>
              </div>
            ))}
          </div>
        </Frame>
      );
    case "explorer":
      return (
        <Frame className={className}>
          <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full p-6" aria-hidden="true">
            {[...Array(5)].map((_, r) => [...Array(7)].map((__, c) => {
              const v = (r * 7 + c * 3) % 5;
              return <rect key={`${r}${c}`} x={20 + c * 52} y={20 + r * 56} width={46} height={50} fill={v < 3 ? LIME : v === 3 ? SOFT : "#555"} opacity={v < 3 ? 0.75 : 0.9} />;
            }))}
            <text x="22" y="312" fontSize="11" fill="#bbb">Level 4 · installed (lime) · in progress (violet) · not started (grey)</text>
          </svg>
        </Frame>
      );
    case "trades":
      return (
        <Frame dark={false} className={className}>
          <div className="absolute inset-0 p-6 space-y-3 text-sm text-ink">
            {[["Drywall", 86], ["Electrical", 72], ["Mechanical", 64], ["Plumbing", 58], ["Fire protection", 47], ["Flooring", 31]].map(([n, v]) => (
              <div key={n as string}>
                <div className="flex justify-between"><span>{n}</span><span>{v}%</span></div>
                <div className="mt-1 h-3 bg-white"><div className="h-full bg-ink" style={{ width: `${v}%` }}><div className="h-full bg-accent" style={{ width: "28%" }} /></div></div>
              </div>
            ))}
          </div>
        </Frame>
      );
    case "benchmark":
      return (
        <Frame dark={false} className={className}>
          <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full p-5" aria-hidden="true">
            {[...Array(8)].map((_, i) => {
              const h = 60 + ((i * 53) % 130);
              return <rect key={i} x={30 + i * 44} y={270 - h} width={30} height={h} fill={i === 5 ? LIME : i % 2 ? SOFT : INDIGO} />;
            })}
            <line x1="20" x2="390" y1="150" y2="150" stroke="#292929" strokeDasharray="4 5" /><text x="300" y="142" fontSize="11" fill="#292929">Industry median</text>
          </svg>
        </Frame>
      );
    case "delay":
      return (
        <div className={`w-full ${className}`}>
          <svg viewBox="0 0 520 360" className="w-full" role="img" aria-label="Illustrative chart: project delay without and with ProgressProof">
            {[0, 1, 2, 3].map((i) => <g key={i}><line x1="60" x2="500" y1={40 + i * 75} y2={40 + i * 75} stroke="#d6d6d6" /><text x="14" y={44 + i * 75} fontSize="12" fill="#979797">{40 - i * 10}%</text></g>)}
            <rect x="90" y="113" width="80" height="187" fill="#292929" /><text x="130" y="285" textAnchor="middle" fill="#fff" fontSize="22">35%</text>
            <rect x="228" y="150" width="80" height="150" fill={SOFT} /><text x="268" y="285" textAnchor="middle" fill="#292929" fontSize="22">28%</text>
            <rect x="366" y="210" width="80" height="90" fill={LIME} /><text x="406" y="285" textAnchor="middle" fill="#292929" fontSize="22">17%</text>
            <line x1="80" x2="470" y1="210" y2="210" stroke="#292929" strokeDasharray="2 4" />
            {["Baseline", "With tracking", "With tracking + action"].map((t, i) => <text key={t} x={130 + i * 138} y="328" textAnchor="middle" fontSize="12" fill="#797979">{t}</text>)}
          </svg>
          <p className="mt-1 text-xs text-grey">Illustrative sample data, not a customer result.</p>
        </div>
      );
    case "integrations":
      return (
        <Frame className={className}>
          <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full" aria-hidden="true">
            {[["BIM", 70, 60], ["Schedule", 330, 60], ["360° capture", 60, 250], ["Drone", 340, 250], ["Reports", 200, 295]].map(([n, x, y]) => (
              <g key={n as string}><line x1="200" y1="160" x2={x as number} y2={y as number} stroke={LIME} strokeWidth="1.5" strokeDasharray="4 5" /><rect x={(x as number) - 44} y={(y as number) - 15} width="88" height="30" fill="#3d3d3d" stroke="#6a6a6a" /><text x={x as number} y={(y as number) + 5} textAnchor="middle" fontSize="12" fill="#fff">{n}</text></g>
            ))}
            <circle cx="200" cy="160" r="40" fill={LIME} /><text x="200" y="165" textAnchor="middle" fontSize="13" fill="#292929" fontWeight="600">Data hub</text>
          </svg>
        </Frame>
      );
    case "capture":
      return (
        <Frame className={className}>
          <SiteScene seed={3} grid={false} />
          <div className="absolute right-5 top-5 rounded bg-black/60 px-3 py-2 text-xs text-white">● 360° capture · Level 3 · 214 photos</div>
          <div className="absolute left-5 bottom-5 flex gap-2">{["360 cam", "Drone", "Laser scan", "Phone"].map((t) => <span key={t} className="rounded-full bg-accent px-3 py-1 text-xs text-ink">{t}</span>)}</div>
        </Frame>
      );
    case "timeline":
      return (
        <Frame dark={false} className={className}>
          <div className="absolute inset-0 p-6 text-sm text-ink">
            <p className="text-xs uppercase tracking-[0.12em] text-grey">Level 2 · East wall · history</p>
            <div className="mt-5 space-y-4 border-l-2 border-ink pl-5">
              {[["12 Mar", "Studs erected"], ["19 Mar", "MEP rough-in 60%"], ["26 Mar", "Insulation + board"], ["02 Apr", "Taped, ready for paint"]].map(([d, t]) => (
                <div key={d} className="relative"><span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full bg-accent ring-2 ring-ink" /><span className="text-grey">{d}</span> <span className="ml-2">{t}</span></div>
              ))}
            </div>
          </div>
        </Frame>
      );
    case "report":
      return (
        <Frame dark={false} className={className}>
          <div className="absolute inset-6 bg-white p-5 shadow-md">
            <div className="h-3 w-2/5 bg-ink" />
            <div className="mt-4 space-y-2">{[90, 80, 86, 60, 75, 40].map((w, i) => <div key={i} className="h-2 bg-mist" style={{ width: `${w}%` }} />)}</div>
            <div className="mt-6 grid grid-cols-3 gap-3">{["64%", "-1.8w", "7"].map((v) => <div key={v} className="border border-line p-3 text-center font-display text-2xl">{v}</div>)}</div>
          </div>
        </Frame>
      );
    case "workforce":
      return (
        <Frame className={className}>
          <svg viewBox="0 0 400 320" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <rect x="30" y="30" width="340" height="250" fill="none" stroke="#666" />
            <line x1="200" y1="30" x2="200" y2="280" stroke="#666" /><line x1="30" y1="150" x2="370" y2="150" stroke="#666" />
            {[[70, 70], [120, 100], [90, 200], [260, 80], [300, 110], [250, 210], [330, 230], [150, 240]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="7" fill={i % 3 === 0 ? LIME : i % 3 === 1 ? SOFT : "#fff"} />)}
          </svg>
        </Frame>
      );
    case "risk":
      return (
        <Frame dark={false} className={className}>
          <div className="absolute inset-0 p-6 space-y-3 text-sm text-ink">
            {[["Install risers L5–L7", "High", 88], ["Curtain wall east", "Medium", 61], ["Generator hookup", "Medium", 54], ["Fit-out L2", "Low", 22]].map(([n, l, v]) => (
              <div key={n as string} className="bg-white p-3 shadow-sm"><div className="flex justify-between"><span>{n}</span><span className={l === "High" ? "text-[#c0392b]" : l === "Medium" ? "text-[#b7791f]" : "text-[#2f8f4e]"}>{l}</span></div><div className="mt-2 h-1.5 bg-mist"><div className="h-full bg-ink" style={{ width: `${v}%` }} /></div></div>
            ))}
          </div>
        </Frame>
      );
    case "boardroom":
    default:
      return (
        <Frame className={className}>
          <div className="absolute inset-0 grid place-items-center">
            <div className="grid grid-cols-3 gap-3 p-8 w-full">
              {["Portfolio", "Schedule", "Risk", "Trades", "Cash flow", "Benchmark"].map((t, i) => (
                <div key={t} className="aspect-[4/3] p-3 text-xs text-white" style={{ background: i % 3 === 0 ? "#444" : i % 3 === 1 ? "#3a3a3a" : "#505050" }}>
                  {t}<div className="mt-3 h-1.5 bg-white/20"><div className="h-full bg-accent" style={{ width: `${40 + i * 9}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
        </Frame>
      );
  }
}
