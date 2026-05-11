import { useState, useEffect } from "react";
import type { ChapterStepProps } from "../../registry/types";
import "./Coldopen.css";

/* ── PRNG ── */
function mulberry32(a: number) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ═══════════════════════════════════════════
   Body model geometry
   ═══════════════════════════════════════════ */
interface Rect { x: number; y: number; w: number; h: number; }
interface Circle { cx: number; cy: number; r: number; }

const HEAD: Circle = { cx: 180, cy: 54, r: 52 };
const TORSO: Rect = { x: 105, y: 108, w: 150, h: 178 };
const L_ARM: Rect = { x: 30, y: 118, w: 75, h: 158 };
const R_ARM: Rect = { x: 255, y: 118, w: 75, h: 158 };
const L_LEG: Rect = { x: 108, y: 290, w: 62, h: 195 };
const R_LEG: Rect = { x: 190, y: 290, w: 62, h: 195 };

const ALL_PARTS: { id: string; rect?: Rect; circle?: Circle }[] = [
  { id: "head", circle: HEAD },
  { id: "torso", rect: TORSO },
  { id: "larm", rect: L_ARM },
  { id: "rarm", rect: R_ARM },
  { id: "lleg", rect: L_LEG },
  { id: "rleg", rect: R_LEG },
];

function randomPointInCircle(rng: () => number, c: Circle): { x: number; y: number } {
  const a = rng() * Math.PI * 2;
  const rad = Math.sqrt(rng()) * c.r;
  return { x: c.cx + Math.cos(a) * rad, y: c.cy + Math.sin(a) * rad };
}
function randomPointInRect(rng: () => number, r: Rect): { x: number; y: number } {
  return { x: r.x + rng() * r.w, y: r.y + rng() * r.h };
}
function randomPointInRectMargin(rng: () => number, r: Rect, margin: number): { x: number; y: number } {
  const side = rng();
  if (side < 0.25) return { x: r.x + rng() * r.w, y: r.y + rng() * margin };
  if (side < 0.5) return { x: r.x + rng() * r.w, y: r.y + r.h - margin + rng() * margin };
  if (side < 0.75) return { x: r.x + rng() * margin, y: r.y + rng() * r.h };
  return { x: r.x + r.w - margin + rng() * margin, y: r.y + rng() * r.h };
}
function randomPointInRectInner(rng: () => number, r: Rect, margin: number): { x: number; y: number } {
  return { x: r.x + margin + rng() * (r.w - 2 * margin), y: r.y + margin + rng() * (r.h - 2 * margin) };
}

/* Generate identical round cells for step 3 */
function genIdenticalCells(seed: number): { partId: string; x: number; y: number; size: number; delay: number }[] {
  const cells: ReturnType<typeof genIdenticalCells> = [];
  const rng = mulberry32(seed);
  const configs: { partId: string; count: number; size: number }[] = [
    { partId: "head", count: 35, size: 11 },
    { partId: "torso", count: 60, size: 12 },
    { partId: "larm", count: 25, size: 10 },
    { partId: "rarm", count: 25, size: 10 },
    { partId: "lleg", count: 30, size: 10 },
    { partId: "rleg", count: 30, size: 10 },
  ];
  for (const cfg of configs) {
    const part = ALL_PARTS.find(p => p.id === cfg.partId)!;
    for (let i = 0; i < cfg.count; i++) {
      const pt = part.circle
        ? randomPointInCircle(rng, part.circle)
        : randomPointInRect(rng, part.rect!);
      cells.push({ partId: cfg.partId, x: pt.x, y: pt.y, size: cfg.size, delay: i * 0.025 + Math.random() * 0.15 });
    }
  }
  return cells;
}

/* ── Step 4 specialized cells ── */
interface SpecCell {
  partId: string;
  x: number; y: number;
  type: "neuron-cluster" | "conn-shape" | "epi-column" | "muscle-strand";
  w: number; h: number;
  sx: number; sy: number;
  delay: number;
}

function genSpecCells(seed: number): SpecCell[] {
  const cells: SpecCell[] = [];
  const rng = mulberry32(seed);

  // Head — neuron cluster cells (small round, many)
  for (let i = 0; i < 30; i++) {
    const pt = randomPointInCircle(rng, HEAD);
    const size = 14 + rng() * 8;
    cells.push({
      partId: "head", x: pt.x, y: pt.y,
      type: "neuron-cluster", w: size, h: size,
      sx: (rng() - 0.5) * 120, sy: (rng() - 0.5) * 80,
      delay: i * 0.03,
    });
  }

  // Torso — connective tissue shapes (bone blocks, blood discs, fat spheres)
  const connShapes = ["bone", "blood", "fat"];
  for (let i = 0; i < 35; i++) {
    const pt = randomPointInRect(rng, TORSO);
    const shape = connShapes[i % 3];
    const w = shape === "bone" ? 12 : shape === "blood" ? 10 : 14;
    const h = shape === "bone" ? 20 : shape === "blood" ? 10 : 14;
    cells.push({
      partId: "torso", x: pt.x, y: pt.y,
      type: "conn-shape", w, h,
      sx: (rng() - 0.5) * 150, sy: (rng() - 0.5) * 150,
      delay: i * 0.035,
    });
  }

  // Limbs — outer ring epithelial + inner muscle
  for (const limb of [L_ARM, R_ARM, L_LEG, R_LEG]) {
    const pid = limb === L_ARM ? "larm" : limb === R_ARM ? "rarm" : limb === L_LEG ? "lleg" : "rleg";
    // Outer ring: epithelial columnar cells (along edges)
    for (let i = 0; i < 18; i++) {
      const pt = randomPointInRectMargin(rng, limb, 14);
      cells.push({
        partId: pid, x: pt.x, y: pt.y,
        type: "epi-column", w: 8, h: 14,
        sx: (rng() - 0.5) * 100, sy: (rng() - 0.5) * 80,
        delay: i * 0.04,
      });
    }
    // Inner: muscle strands
    for (let i = 0; i < 14; i++) {
      const pt = randomPointInRectInner(rng, limb, 14);
      cells.push({
        partId: pid, x: pt.x, y: pt.y,
        type: "muscle-strand", w: limb.w - 20, h: 3,
        sx: (rng() - 0.5) * 80, sy: (rng() - 0.5) * 60,
        delay: i * 0.05,
      });
    }
  }

  return cells;
}

/* ── Tissue card data ── */
const EPI_CELLS = Array.from({ length: 24 }, (_, i) => ({
  row: Math.floor(i / 6), col: i % 6,
  dx: (Math.random() - 0.5) * 80, dy: (Math.random() - 0.5) * 40,
  dr: (Math.random() - 0.5) * 40, delay: Math.random() * 0.6,
}));

const MUSCLE_FIBERS = [
  { y: 12, cp1y: 0, cp2y: 0, delay: 0 },
  { y: 28, cp1y: 10, cp2y: 10, delay: 0.1 },
  { y: 44, cp1y: 20, cp2y: 20, delay: 0.2 },
  { y: 58, cp1y: 32, cp2y: 32, delay: 0.3 },
  { y: 72, cp1y: 44, cp2y: 44, delay: 0.4 },
  { y: 86, cp1y: 56, cp2y: 56, delay: 0.5 },
];

/* ── Neuron SVG helpers ── */
function hexPoints(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 180) * (60 * i - 30);
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}
function hexVertex(cx: number, cy: number, r: number, idx: number): { x: number; y: number } {
  const a = (Math.PI / 180) * (60 * idx - 30);
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

/* Neuron positions for the card */
const NEURON_POS = [
  { cx: 55, cy: 35, rd: 14, ax: 130, ay: 55, d: 0 },
  { cx: 135, cy: 25, rd: 12, ax: 55, ay: 65, d: 0.3 },
  { cx: 95, cy: 75, rd: 13, ax: 175, ay: 55, d: 0.55 },
];

/* Connective sub-frame data */
const BONE_BLOCKS = [{ dx: -10, dy: 0, d: 0 }, { dx: 5, dy: -5, d: 0.15 }, { dx: 0, dy: 5, d: 0.3 }];
const BLOOD_DISCS = [{ dx: 0, dy: 0, d: 0 }, { dx: 8, dy: -3, d: 0.12 }, { dx: -6, dy: 3, d: 0.24 }];
const FAT_SPHERES = [{ dx: -5, dy: -3, d: 0 }, { dx: 8, dy: 2, d: 0.18 }];
const TENDON_CABLES = [{ dx: 0, dy: 0, d: 0 }, { dx: 0, dy: 12, d: 0.2 }];

/* Pre-compute step 3 & 4 cells (stable across renders) */
const IDENTICAL_CELLS = genIdenticalCells(42);
const SPEC_CELLS = genSpecCells(77);

/* ═══════════════════════════════════════════
   Component
   ═══════════════════════════════════════════ */
export default function Coldopen({ step }: ChapterStepProps) {
  /* Step 3 dissolve timer */
  const [dissolving, setDissolving] = useState(false);
  useEffect(() => {
    if (step !== 3) { setDissolving(false); return; }
    const t = setTimeout(() => setDissolving(true), 2400);
    return () => clearTimeout(t);
  }, [step]);

  /* ── Body part render helper ── */
  function bodyPartStyle(p: typeof ALL_PARTS[number]): React.CSSProperties {
    if (p.circle) {
      return {
        left: p.circle.cx - p.circle.r, top: p.circle.cy - p.circle.r,
        width: p.circle.r * 2, height: p.circle.r * 2,
      };
    }
    return { left: p.rect!.x, top: p.rect!.y, width: p.rect!.w, height: p.rect!.h };
  }

  /* ═══════════════════════════════════════════
     STEP 0
     ═══════════════════════════════════════════ */
  if (step === 0)
    return (
      <div className="co-scene-0">
        <div className="co-draft-line" />
        <h1 className="co-hero-question">
          一颗<span className="co-accent">细胞</span>&nbsp;→&nbsp;万亿<span className="co-accent">细胞</span><span className="co-mark">？</span>
        </h1>
        <div className="co-hero-sub">
          能直接形成<span className="co-q">动物</span>吗<span className="co-q">？</span>
        </div>
        <div className="co-draft-line" />
      </div>
    );

  /* ═══════════════════════════════════════════
     STEP 1
     ═══════════════════════════════════════════ */
  if (step === 1)
    return (
      <div className="co-scene-1">
        <span className="co-answer-label">▸ 关键就四个字</span>
        <span className="co-answer-big">细胞分化</span>
        <div className="co-answer-underline" />
      </div>
    );

  /* ═══════════════════════════════════════════
     STEP 2
     ═══════════════════════════════════════════ */
  if (step === 2)
    return (
      <div className="co-scene-2">
        <div className="co-division-row">
          <div className="co-cell-group" style={{ animationDelay: "0s" }}>
            <div className="co-cell co-nucleus" /><span className="co-step-label">受精卵</span>
          </div>
          <span className="co-arrow" style={{ animationDelay: "0.2s" }}>→</span>
          <div className="co-cell-group" style={{ animationDelay: "0.4s" }}>
            <div style={{ display: "flex", gap: 12 }}>
              <div className="co-cell co-nucleus" style={{ width: 70, height: 70 }} />
              <div className="co-cell co-nucleus" style={{ width: 70, height: 70 }} />
            </div>
            <span className="co-step-label">分裂</span>
          </div>
          <span className="co-arrow" style={{ animationDelay: "0.7s" }}>→</span>
          <div className="co-cell-group" style={{ animationDelay: "0.9s" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10 }}>
              <div className="co-cell co-nucleus" style={{ width: 52, height: 52 }} />
              <div className="co-cell co-nucleus" style={{ width: 52, height: 52 }} />
              <div className="co-cell co-nucleus" style={{ width: 52, height: 52 }} />
              <div className="co-cell co-nucleus" style={{ width: 52, height: 52 }} />
            </div>
            <span className="co-step-label">继续分裂</span>
          </div>
        </div>
      </div>
    );

  /* ═══════════════════════════════════════════
     STEP 3 — Identical cells form body → dissolve
     ═══════════════════════════════════════════ */
  if (step === 3)
    return (
      <div className="co-scene-3">
        <span className="co-scene-3-label">全是同一种细胞，能拼出一个人吗？</span>
        <div className={`co-body-container${dissolving ? " co-dissolving" : ""}`}>
          {ALL_PARTS.map(part => {
            const cls = part.id === "head" ? "co-body-head" : part.id === "torso" ? "co-body-torso" : "co-body-limb";
            const pCells = IDENTICAL_CELLS.filter(c => c.partId === part.id);
            return (
              <div key={part.id} className={`co-body-part ${cls}`} style={bodyPartStyle(part)}>
                {pCells.map((c, i) => (
                  <div
                    key={i}
                    className="co-body-dot"
                    style={{
                      left: c.x - (part.rect?.x ?? part.circle!.cx - part.circle!.r) - c.size / 2,
                      top: c.y - (part.rect?.y ?? part.circle!.cy - part.circle!.r) - c.size / 2,
                      width: c.size, height: c.size,
                      animationDelay: `${c.delay}s`,
                      border: `1.5px dashed var(--accent)`,
                      background: "var(--accent-soft)",
                    }}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    );

  /* ═══════════════════════════════════════════
     STEP 4 — Differentiated cells form body
     ═══════════════════════════════════════════ */
  if (step === 4)
    return (
      <div className="co-scene-4">
        <span className="co-scene-4-label">不同种类的细胞，各自归位 → 才能构成动物体</span>
        <div className="co-body-container">
          {ALL_PARTS.map(part => {
            const cls = part.id === "head" ? "co-body-head" : part.id === "torso" ? "co-body-torso" : "co-body-limb";
            const pCells = SPEC_CELLS.filter(c => c.partId === part.id);
            const refX = part.rect?.x ?? part.circle!.cx - part.circle!.r;
            const refY = part.rect?.y ?? part.circle!.cy - part.circle!.r;
            return (
              <div key={part.id} className={`co-body-part ${cls}`} style={bodyPartStyle(part)}>
                {pCells.map((c, i) => {
                  const style: React.CSSProperties = {
                    left: c.x - refX - c.w / 2,
                    top: c.y - refY - c.h / 2,
                    width: c.w, height: c.h,
                    animationDelay: `${c.delay}s`,
                    ["--sx" as never]: `${c.sx}px`,
                    ["--sy" as never]: `${c.sy}px`,
                  };
                  if (c.type === "neuron-cluster") {
                    return <div key={i} className="co-spec-cell co-neuron-cluster" style={{ ...style, borderRadius: "50%" }} />;
                  }
                  if (c.type === "conn-shape") {
                    const br = c.w === c.h ? "50%" : "3px";
                    return <div key={i} className="co-spec-cell co-conn-shape" style={{ ...style, borderRadius: br }} />;
                  }
                  if (c.type === "epi-column") {
                    return <div key={i} className="co-spec-cell co-epi-column" style={style} />;
                  }
                  return <div key={i} className="co-spec-cell co-muscle-strand" style={style} />;
                })}
              </div>
            );
          })}
        </div>
        <div className="co-diff-concept">
          <span className="co-diff-badge">细胞分化</span>
        </div>
      </div>
    );

  /* ═══════════════════════════════════════════
     STEP 5 — Definition three dimensions
     ═══════════════════════════════════════════ */
  if (step === 5)
    return (
      <div className="co-scene-5">
        <span className="co-def-header">细胞分化</span>
        <div className="co-dims">
          <div className="co-dim">
            <div className="co-dim-icon co-morph">
              <svg width="44" height="44" viewBox="0 0 44 44">
                <circle cx="22" cy="22" r="15" fill="none" stroke="var(--accent)" strokeWidth="2" strokeDasharray="4 3" />
                <circle cx="22" cy="22" r="7" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="3 2" />
              </svg>
            </div>
            <span className="co-dim-label">形态</span>
            <span className="co-dim-desc">外形从相同<br />变得多样</span>
          </div>
          <div className="co-def-divider" />
          <div className="co-dim">
            <div className="co-dim-icon co-struct">
              <svg width="48" height="48" viewBox="0 0 48 48">
                <rect x="10" y="10" width="12" height="12" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="26" y="10" width="12" height="28" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="3 2" />
                <rect x="10" y="26" width="12" height="12" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="3 2" />
              </svg>
            </div>
            <span className="co-dim-label">结构</span>
            <span className="co-dim-desc">内部构造发生<br />差异性变化</span>
          </div>
          <div className="co-def-divider" />
          <div className="co-dim">
            <div className="co-dim-icon co-func">
              <svg width="44" height="44" viewBox="0 0 44 44">
                <polygon points="22,4 36,14 36,30 22,40 8,30 8,14" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="3 2" />
                <text x="22" y="26" textAnchor="middle" fill="var(--accent)" fontSize="11" fontFamily="var(--font-mono)">f(x)</text>
              </svg>
            </div>
            <span className="co-dim-label">功能</span>
            <span className="co-dim-desc">各自承担<br />不同的生理角色</span>
          </div>
        </div>
      </div>
    );

  /* ═══════════════════════════════════════════
     STEP 6 — Four tissue types
     ═══════════════════════════════════════════ */
  if (step === 6)
    return (
      <div className="co-scene-6">
        <div className="co-tissues-grid">

          {/* ── Epithelial ── */}
          <div className="co-tissue-card">
            <div className="co-epi-stage">
              {EPI_CELLS.map((c, i) => (
                <div key={i} className="co-epi-cell" style={{
                  animationDelay: `${c.delay}s`,
                  ["--dx" as never]: `${c.dx}px`, ["--dr" as never]: `${c.dr}deg`,
                }} />
              ))}
            </div>
            <span className="co-tissue-card-label">上皮组织</span>
            <span className="co-tissue-card-sub">紧密排列 · 保护分泌</span>
          </div>

          {/* ── Muscle — curved fibers converging at endpoints ── */}
          <div className="co-tissue-card">
            <div className="co-muscle-stage">
              <svg viewBox="0 0 200 100" className="co-neuron-svg">
                {/* Tendon anchor points */}
                <circle cx="12" cy="50" r="3" fill="var(--accent)" opacity="0.6" />
                <circle cx="188" cy="50" r="3" fill="var(--accent)" opacity="0.6" />
                {MUSCLE_FIBERS.map((f, i) => (
                  <path
                    key={i}
                    className="co-muscle-fiber-line"
                    d={`M 12 ${f.y} Q 60 ${f.cp1y} 100 ${50 + (f.y - 50) * 0.3} Q 140 ${f.cp2y} 188 ${f.y}`}
                    style={{ animationDelay: `${f.delay}s` }}
                  />
                ))}
              </svg>
            </div>
            <span className="co-tissue-card-label">肌肉组织</span>
            <span className="co-tissue-card-sub">收缩舒张 · 产生运动</span>
          </div>

          {/* ── Nervous — hexagon neurons + dendrites + axons + synapses ── */}
          <div className="co-tissue-card">
            <svg viewBox="0 0 200 110" className="co-neuron-svg">
              {NEURON_POS.map((n, ni) => {
                const hR = n.rd;
                const dendriteIndices = [0, 1, 2, 3, 4]; // 5 corners for dendrites
                const axonIndex = 5; // 1 corner for axon
                return (
                  <g key={ni}>
                    {/* Dendrites from 5 corners */}
                    {dendriteIndices.map(di => {
                      const v = hexVertex(n.cx, n.cy, hR, di);
                      const angle = Math.atan2(v.y - n.cy, v.x - n.cx);
                      const len = 18 + (ni * 7) % 10;
                      const endX = v.x + Math.cos(angle) * len;
                      const endY = v.y + Math.sin(angle) * len;
                      // Branch into 3 short lines at end
                      const branches = [-0.5, 0, 0.5].map(off => {
                        const ba = angle + off;
                        const bl = 7 + Math.abs(off) * 4;
                        return `${(endX + Math.cos(ba) * bl).toFixed(1)},${(endY + Math.sin(ba) * bl).toFixed(1)}`;
                      });
                      // Draw main dendrite + branches
                      return (
                        <g key={di}>
                          <line x1={v.x} y1={v.y} x2={endX} y2={endY}
                            className="co-neuron-dendrite"
                            style={{ animationDelay: `${n.d + 0.2 + di * 0.08}s` }}
                          />
                          {branches.map((bp, bi) => (
                            <line key={bi} x1={endX} y1={endY} x2={bp.split(",")[0]} y2={bp.split(",")[1]}
                              className="co-neuron-dendrite"
                              style={{ animationDelay: `${n.d + 0.4 + di * 0.08 + bi * 0.05}s` }}
                            />
                          ))}
                        </g>
                      );
                    })}
                    {/* Axon from 6th corner */}
                    {(() => {
                      const av = hexVertex(n.cx, n.cy, hR, axonIndex);
                      const aAngle = Math.atan2(n.ay - n.cy, n.ax - n.cx);
                      const axEndX = av.x + Math.cos(aAngle) * 60;
                      const axEndY = av.y + Math.sin(aAngle) * 60;
                      // Terminal branches
                      const termBranches = [-0.4, -0.15, 0.1, 0.35].map(off => {
                        const ba = aAngle + off;
                        const bl = 10 + Math.abs(off) * 5;
                        return `${(axEndX + Math.cos(ba) * bl).toFixed(1)},${(axEndY + Math.sin(ba) * bl).toFixed(1)}`;
                      });
                      return (
                        <g key="axon">
                          <line x1={av.x} y1={av.y} x2={axEndX} y2={axEndY}
                            className="co-neuron-axon"
                            style={{ animationDelay: `${n.d + 0.6}s` }}
                          />
                          {termBranches.map((bp, bi) => (
                            <line key={bi} x1={axEndX} y1={axEndY} x2={bp.split(",")[0]} y2={bp.split(",")[1]}
                              className="co-neuron-dendrite"
                              style={{ animationDelay: `${n.d + 0.9 + bi * 0.06}s` }}
                            />
                          ))}
                          {/* Synapse dot at terminal */}
                          <circle cx={axEndX} cy={axEndY} r="3.5"
                            className="co-neuron-synapse-dot"
                            style={{ animationDelay: `${n.d + 1.1}s` }}
                          />
                        </g>
                      );
                    })()}
                    {/* Hexagon body */}
                    <polygon points={hexPoints(n.cx, n.cy, hR)}
                      className="co-neuron-hex"
                      style={{ animationDelay: `${n.d}s` }}
                    />
                    {/* Nucleus */}
                    <circle cx={n.cx} cy={n.cy} r={hR * 0.35}
                      className="co-neuron-nucleus"
                      style={{ animationDelay: `${n.d + 0.15}s` }}
                    />
                  </g>
                );
              })}
            </svg>
            <span className="co-tissue-card-label">神经组织</span>
            <span className="co-tissue-card-sub">感受刺激 · 传导信号</span>
          </div>

          {/* ── Connective — 4 sub-frames ── */}
          <div className="co-tissue-card">
            <div className="co-conn-grid">
              {/* Bone */}
              <div className="co-conn-sub" style={{ position: "relative" }}>
                {BONE_BLOCKS.map((b, i) => (
                  <div key={i} className="co-conn-bone-block" style={{
                    animationDelay: `${b.d}s`, ["--dx" as never]: `${b.dx}px`, ["--dy" as never]: `${b.dy}px`,
                  }} />
                ))}
                <span className="co-conn-sub-label">骨</span>
              </div>
              {/* Tendon */}
              <div className="co-conn-sub" style={{ position: "relative" }}>
                {TENDON_CABLES.map((t, i) => (
                  <div key={i} className="co-conn-tendon-cable" style={{
                    animationDelay: `${t.d}s`, ["--dx" as never]: `${t.dx}px`, ["--dy" as never]: `${t.dy}px`,
                  }} />
                ))}
                <span className="co-conn-sub-label">肌腱</span>
              </div>
              {/* Fat */}
              <div className="co-conn-sub" style={{ position: "relative" }}>
                {FAT_SPHERES.map((f, i) => (
                  <div key={i} className="co-conn-fat-sphere" style={{
                    animationDelay: `${f.d}s`, ["--dx" as never]: `${f.dx}px`, ["--dy" as never]: `${f.dy}px`,
                  }} />
                ))}
                <span className="co-conn-sub-label">脂肪</span>
              </div>
              {/* Blood */}
              <div className="co-conn-sub" style={{ position: "relative" }}>
                {BLOOD_DISCS.map((b, i) => (
                  <div key={i} className="co-conn-blood-disc" style={{
                    animationDelay: `${b.d}s`, ["--dx" as never]: `${b.dx}px`, ["--dy" as never]: `${b.dy}px`,
                  }} />
                ))}
                <span className="co-conn-sub-label">血液</span>
              </div>
            </div>
            <span className="co-tissue-card-label">结缔组织</span>
            <span className="co-tissue-card-sub">支持 · 连接 · 保护 · 营养</span>
          </div>

        </div>
      </div>
    );

  return null;
}
