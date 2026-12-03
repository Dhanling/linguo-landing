/* [kuis-ielts-visual-v1] Owner 3 Des 2026: IELTS Writing Task 1 tampil sebagai GAMBAR
   seperti ujian asli — bar chart, line graph, pie chart, tabel, peta sebelum/sesudah,
   dan diagram proses. Datanya ditulis edge fn generate-quiz (dashboard) di stimulus:
   satu baris "[[VISUAL]]{json}". Komponen ini KEMBAR dengan
   linguo-admin-dashboard src/components/quiz/IeltsVisual.tsx — ubah keduanya. */
import React from "react";

export const PENANDA_VISUAL = "[[VISUAL]]";

/** Pisahkan baris [[VISUAL]] dari stimulus. `judul` = baris judul (tanpa versi teks data). */
export function ambilVisual(stimulus: string | null | undefined): { visual: any | null; judul: string; teks: string } {
  const s = String(stimulus ?? "");
  const i = s.indexOf(PENANDA_VISUAL);
  if (i < 0) return { visual: null, judul: "", teks: s };
  const teks = s.slice(0, i).trim();
  let visual: any = null;
  try {
    visual = JSON.parse(s.slice(i + PENANDA_VISUAL.length).split("\n")[0]);
  } catch {
    visual = null;
  }
  if (!visual || typeof visual !== "object" || !visual.kind) return { visual: null, judul: "", teks };
  const baris = teks.split("\n").map((b) => b.trim()).filter(Boolean);
  const judul = String(visual.title || (baris[0] && /^WRITING TASK/i.test(baris[0]) ? baris[1] : baris[0]) || "");
  return { visual, judul, teks };
}

/** Teks tanpa baris [[VISUAL]] — untuk tampilan teks/terjemahan/TTS. */
export function buangVisual(teks: string): string {
  return String(teks ?? "").replace(/\n?\[\[VISUAL\]\][^\n]*/g, "");
}

const WARNA = ["#1A9E9E", "#F59E0B", "#6366F1", "#E11D48", "#10B981", "#8B5CF6", "#64748B", "#0EA5E9"];
const TINTA = "#334155";
const GARIS_KOMPAS = "#CBD5E1";
const FONT = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";

function fmt(n: number): string {
  return Math.abs(n) >= 1000 ? n.toLocaleString("en-GB") : String(Math.round(n * 100) / 100);
}

/** Skala sumbu "rapi": 0..maks dengan 4–6 garis bantu. */
function skala(maks: number, min: number): { lo: number; hi: number; step: number } {
  const lo0 = Math.min(0, min);
  const span = Math.max(1e-9, maks - lo0);
  const kasar = span / 5;
  const pangkat = Math.pow(10, Math.floor(Math.log10(kasar)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pangkat).find((x) => span / x <= 6) ?? 10 * pangkat;
  return { lo: Math.floor(lo0 / step) * step, hi: Math.ceil(maks / step) * step || step, step };
}

function Legenda({ nama }: { nama: string[] }) {
  return (
    <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[12px] text-slate-700">
      {nama.map((n, i) => (
        <span key={i} className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: WARNA[i % WARNA.length] }} />
          {n}
        </span>
      ))}
    </div>
  );
}

function GrafikXY({ v }: { v: any }) {
  const cats: string[] = v.categories ?? [];
  const series: { name: string; values: number[] }[] = v.series ?? [];
  const semua = series.flatMap((s) => s.values);
  const { lo, hi, step } = skala(Math.max(0, ...semua), Math.min(0, ...semua));
  const W = 640, H = 340, L = 56, R = 16, T = 16, B = 52;
  const pw = W - L - R, ph = H - T - B;
  const y = (n: number) => T + ph - ((n - lo) / (hi - lo)) * ph;
  const ticks: number[] = [];
  for (let t = lo; t <= hi + step / 2; t += step) ticks.push(Math.round(t * 1e6) / 1e6);
  const lebarKat = pw / Math.max(1, cats.length);
  const bar = v.kind === "bar";
  const lebarBatang = Math.min(34, (lebarKat * 0.78) / Math.max(1, series.length));
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" style={{ fontFamily: FONT }} role="img" aria-label={v.title}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke={t === 0 ? "#94A3B8" : "#E2E8F0"} strokeWidth={1} />
            <text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill={TINTA}>{fmt(t)}</text>
          </g>
        ))}
        {v.unit ? (
          <text x={14} y={T + ph / 2} transform={`rotate(-90 14 ${T + ph / 2})`} textAnchor="middle" fontSize={11.5} fill={TINTA} fontWeight={600}>{v.unit}</text>
        ) : null}
        {cats.map((c, i) => {
          const cx = L + lebarKat * (i + 0.5);
          return (
            <text key={i} x={cx} y={T + ph + 18} textAnchor="middle" fontSize={11.5} fill={TINTA}>
              {c.length > 14 ? `${c.slice(0, 13)}…` : c}
            </text>
          );
        })}
        {v.x_label ? <text x={L + pw / 2} y={H - 8} textAnchor="middle" fontSize={11.5} fill={TINTA} fontWeight={600}>{v.x_label}</text> : null}
        {bar
          ? series.map((s, si) =>
              s.values.map((n, i) => {
                const x0 = L + lebarKat * (i + 0.5) - (lebarBatang * series.length) / 2 + si * lebarBatang;
                const y0 = y(Math.max(0, n)), y1 = y(Math.min(0, n));
                return <rect key={`${si}-${i}`} x={x0 + 1} y={y0} width={lebarBatang - 2} height={Math.max(1, y1 - y0)} fill={WARNA[si % WARNA.length]} rx={2} />;
              }),
            )
          : series.map((s, si) => {
              const titik = s.values.map((n, i) => [L + lebarKat * (i + 0.5), y(n)] as const);
              return (
                <g key={si}>
                  <polyline points={titik.map((p) => p.join(",")).join(" ")} fill="none" stroke={WARNA[si % WARNA.length]} strokeWidth={2.5} strokeLinejoin="round" />
                  {titik.map(([px, py], i) => <circle key={i} cx={px} cy={py} r={3.5} fill="#fff" stroke={WARNA[si % WARNA.length]} strokeWidth={2} />)}
                </g>
              );
            })}
        <line x1={L} x2={L} y1={T} y2={T + ph} stroke="#94A3B8" />
      </svg>
      {series.length > 1 || series[0]?.name ? <Legenda nama={series.map((s) => s.name)} /> : null}
    </div>
  );
}

function Pai({ v }: { v: any }) {
  const charts: { label: string; slices: { name: string; value: number }[] }[] = v.charts ?? [];
  const nama: string[] = [];
  for (const c of charts) for (const s of c.slices) if (!nama.includes(s.name)) nama.push(s.name);
  const warna = (n: string) => WARNA[nama.indexOf(n) % WARNA.length];
  return (
    <div>
      <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${Math.min(charts.length, 3)}, minmax(0, 1fr))` }}>
        {charts.map((c, ci) => {
          const total = c.slices.reduce((a, s) => a + s.value, 0) || 1;
          let sudut = -Math.PI / 2;
          return (
            <div key={ci} className="text-center">
              <svg viewBox="0 0 220 220" className="mx-auto h-auto w-full max-w-[240px]" style={{ fontFamily: FONT }} role="img" aria-label={c.label}>
                {c.slices.map((s, si) => {
                  const a = (s.value / total) * Math.PI * 2;
                  const a0 = sudut, a1 = sudut + a;
                  sudut = a1;
                  const r = 100, cx = 110, cy = 110;
                  const p0 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)];
                  const p1 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)];
                  const d = c.slices.length === 1
                    ? `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0`
                    : `M ${cx} ${cy} L ${p0[0]} ${p0[1]} A ${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${p1[0]} ${p1[1]} Z`;
                  const tengah = (a0 + a1) / 2;
                  const lx = cx + r * 0.64 * Math.cos(tengah), ly = cy + r * 0.64 * Math.sin(tengah);
                  return (
                    <g key={si}>
                      <path d={d} fill={warna(s.name)} stroke="#fff" strokeWidth={1.5} />
                      {s.value / total >= 0.06 ? (
                        <text x={lx} y={ly + 4} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="#fff">{fmt(s.value)}%</text>
                      ) : null}
                    </g>
                  );
                })}
              </svg>
              <p className="mt-1 text-[13px] font-bold text-slate-700">{c.label}</p>
              {/* Irisan kecil tak muat angkanya di dalam — ditulis di bawah. */}
              {c.slices.some((s) => s.value / total < 0.06) ? (
                <p className="text-[11px] text-slate-500">
                  {c.slices.filter((s) => s.value / total < 0.06).map((s) => `${s.name} ${fmt(s.value)}%`).join(" · ")}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
      <Legenda nama={nama} />
    </div>
  );
}

function Tabel({ v }: { v: any }) {
  const cols: string[] = v.columns ?? [];
  const rows: string[][] = v.rows ?? [];
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-[13.5px] text-slate-800">
        <thead>
          <tr>
            {cols.map((c, i) => (
              <th key={i} className="border border-slate-300 bg-slate-100 px-3 py-2 text-left font-bold">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={ri}>
              {r.map((x, i) => (
                <td key={i} className={`border border-slate-300 px-3 py-1.5 ${i === 0 ? "font-semibold" : "tabular-nums"}`}>{x}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const GAYA_PETA: Record<string, { fill: string; stroke: string; teks: string; pola?: string }> = {
  building: { fill: "#CBD5E1", stroke: "#64748B", teks: "#1E293B" },
  housing: { fill: "#FDE68A", stroke: "#B45309", teks: "#78350F" },
  shop: { fill: "#FBCFE8", stroke: "#BE185D", teks: "#831843" },
  park: { fill: "#BBF7D0", stroke: "#15803D", teks: "#14532D" },
  trees: { fill: "#86EFAC", stroke: "#15803D", teks: "#14532D", pola: "pohon" },
  water: { fill: "#BAE6FD", stroke: "#0369A1", teks: "#0C4A6E" },
  road: { fill: "#E2E8F0", stroke: "#94A3B8", teks: "#334155" },
  path: { fill: "#F1F5F9", stroke: "#CBD5E1", teks: "#475569" },
  car_park: { fill: "#E5E7EB", stroke: "#6B7280", teks: "#374151", pola: "garis" },
  field: { fill: "#ECFCCB", stroke: "#65A30D", teks: "#365314" },
  sports: { fill: "#A7F3D0", stroke: "#047857", teks: "#064E3B" },
};

function Peta({ v }: { v: any }) {
  const maps: { label: string; features: any[] }[] = v.maps ?? [];
  const S = 3.2; // 100 satuan → 320 px
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {maps.map((m, mi) => (
        <div key={mi}>
          <p className="mb-1 text-center text-[13px] font-bold text-slate-700">{m.label}</p>
          <svg viewBox="0 0 340 340" className="h-auto w-full rounded-lg border border-slate-300 bg-[#FAFAF7]" style={{ fontFamily: FONT }} role="img" aria-label={m.label}>
            <defs>
              <pattern id={`garis-${mi}`} width="8" height="8" patternUnits="userSpaceOnUse">
                <path d="M0 0 L0 8" stroke="#9CA3AF" strokeWidth="1" />
              </pattern>
              <pattern id={`pohon-${mi}`} width="14" height="14" patternUnits="userSpaceOnUse">
                <circle cx="7" cy="7" r="4" fill="#22C55E" opacity="0.7" />
              </pattern>
            </defs>
            <g transform="translate(10 10)">
              {/* Jalan & air dulu supaya bangunan di atasnya. */}
              {[...m.features].sort((a, b) => urutan(a.type) - urutan(b.type)).map((f, fi) => {
                const g = GAYA_PETA[f.type] ?? GAYA_PETA.building;
                const x = f.x * S, y = f.y * S, w = f.w * S, h = f.h * S;
                const tipis = Math.min(w, h) < 22;
                const tegak = h > w;
                return (
                  <g key={fi}>
                    <rect x={x} y={y} width={w} height={h} fill={g.fill} stroke={g.stroke} strokeWidth={1.2} rx={f.type === "water" ? 10 : f.type === "road" || f.type === "path" ? 0 : 3} />
                    {g.pola ? <rect x={x} y={y} width={w} height={h} fill={`url(#${g.pola}-${mi})`} rx={3} /> : null}
                    {f.label ? (
                      <text
                        x={x + w / 2}
                        y={y + h / 2 + 4}
                        textAnchor="middle"
                        fontSize={tipis ? 9.5 : 11}
                        fontWeight={600}
                        fill={g.teks}
                        transform={tipis && tegak ? `rotate(-90 ${x + w / 2} ${y + h / 2})` : undefined}
                      >
                        {f.label}
                      </text>
                    ) : null}
                  </g>
                );
              })}
            </g>
            <g transform="translate(316 26)">
              <circle cy={2} r={17} fill="#fff" fillOpacity={0.9} stroke={GARIS_KOMPAS} />
              <path d="M0 -14 L6 4 L0 0 L-6 4 Z" fill={TINTA} />
              <text y={16} textAnchor="middle" fontSize={11} fontWeight={700} fill={TINTA}>N</text>
            </g>
          </svg>
        </div>
      ))}
    </div>
  );
}
function urutan(t: string): number {
  return t === "water" ? 0 : t === "field" || t === "park" || t === "trees" ? 1 : t === "road" || t === "path" ? 2 : 3;
}

function Proses({ v }: { v: any }) {
  const steps: { label: string; note?: string }[] = v.steps ?? [];
  const KOL = 3;
  const bw = 180, bh = 74, gx = 46, gy = 40;
  const baris = Math.ceil(steps.length / KOL);
  const W = KOL * bw + (KOL - 1) * gx + 20;
  const H = baris * bh + (baris - 1) * gy + 20 + (v.cyclic ? 30 : 0);
  // Urutan ular: baris genap kiri→kanan, baris ganjil kanan→kiri.
  const pos = steps.map((_, i) => {
    const r = Math.floor(i / KOL), k = i % KOL;
    const kol = r % 2 === 0 ? k : KOL - 1 - k;
    return { x: 10 + kol * (bw + gx), y: 10 + r * (bh + gy) };
  });
  const potong = (t: string, n: number) => {
    const kata = t.split(" ");
    const out: string[] = [];
    let cur = "";
    for (const k of kata) {
      if ((cur + " " + k).trim().length > n) { if (cur) out.push(cur); cur = k; } else cur = (cur + " " + k).trim();
    }
    if (cur) out.push(cur);
    return out.slice(0, 2);
  };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" style={{ fontFamily: FONT }} role="img" aria-label={v.title}>
      <defs>
        <marker id="panah-proses" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 Z" fill="#1A9E9E" />
        </marker>
      </defs>
      {pos.slice(1).map((p, i) => {
        const a = pos[i];
        const sebaris = a.y === p.y;
        const [x1, y1, x2, y2] = sebaris
          ? p.x > a.x ? [a.x + bw, a.y + bh / 2, p.x - 2, p.y + bh / 2] : [a.x, a.y + bh / 2, p.x + bw + 2, p.y + bh / 2]
          : [a.x + bw / 2, a.y + bh, p.x + bw / 2, p.y - 2];
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1A9E9E" strokeWidth={2.5} markerEnd="url(#panah-proses)" />;
      })}
      {pos.map((p, i) => (
        <g key={i}>
          <rect x={p.x} y={p.y} width={bw} height={bh} rx={12} fill="#F0FDFA" stroke="#1A9E9E" strokeWidth={1.5} />
          <circle cx={p.x + 16} cy={p.y + 16} r={10} fill="#1A9E9E" />
          <text x={p.x + 16} y={p.y + 20} textAnchor="middle" fontSize={11} fontWeight={800} fill="#fff">{i + 1}</text>
          {potong(steps[i].label, 18).map((t, k) => (
            <text key={k} x={p.x + bw / 2 + 8} y={p.y + 22 + k * 14} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="#0F172A">{t}</text>
          ))}
          {potong(steps[i].note ?? "", 26).map((t, k) => (
            <text key={`n${k}`} x={p.x + bw / 2} y={p.y + 50 + k * 12} textAnchor="middle" fontSize={10.5} fill="#475569">{t}</text>
          ))}
        </g>
      ))}
      {v.cyclic && pos.length > 1 ? (
        <text x={W / 2} y={H - 8} textAnchor="middle" fontSize={11.5} fontWeight={700} fill="#1A9E9E">↻ Step {steps.length} leads back to step 1 — the cycle repeats</text>
      ) : null}
    </svg>
  );
}

/** Gambar satu visual Task 1. Data tak dikenal → null (pemanggil menampilkan teks). */
export function IeltsVisual({ visual, judul }: { visual: any; judul?: string }) {
  const isi = (() => {
    switch (visual?.kind) {
      case "bar": case "line": return <GrafikXY v={visual} />;
      case "pie": return <Pai v={visual} />;
      case "table": return <Tabel v={visual} />;
      case "map": return <Peta v={visual} />;
      case "process": return <Proses v={visual} />;
      default: return null;
    }
  })();
  if (!isi) return null;
  return (
    <figure className="m-0">
      {judul || visual.title ? (
        <figcaption className="mb-2 text-center text-[14px] font-bold leading-snug text-slate-800">{judul || visual.title}</figcaption>
      ) : null}
      {isi}
    </figure>
  );
}
