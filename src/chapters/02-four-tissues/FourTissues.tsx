import type { ChapterStepProps } from "../../registry/types";
import "./FourTissues.css";

/* ── Epithelial cells data ── */
const EPI_DATA = Array.from({ length: 24 }, (_, i) => ({
  dx: (Math.random() - 0.5) * 70,
  dr: (Math.random() - 0.5) * 35,
  delay: Math.random() * 0.5,
}));

/* ── Muscle fiber paths ── */
const MUSCLE_FIBERS = [
  { y: 16, cp1y: 2, cp2y: 2, d: 0 },
  { y: 32, cp1y: 12, cp2y: 12, d: 0.08 },
  { y: 48, cp1y: 24, cp2y: 24, d: 0.16 },
  { y: 62, cp1y: 36, cp2y: 36, d: 0.24 },
  { y: 78, cp1y: 50, cp2y: 50, d: 0.32 },
  { y: 94, cp1y: 62, cp2y: 62, d: 0.4 },
];

/* ── Neuron helpers ── */
function hexPoints(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 180) * (60 * i - 30);
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}
function hexVertex(cx: number, cy: number, r: number, idx: number) {
  const a = (Math.PI / 180) * (60 * idx - 30);
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

interface NeuronPos { cx: number; cy: number; rd: number; ax: number; ay: number; d: number; }
const NEURONS: NeuronPos[] = [
  { cx: 55, cy: 32, rd: 13, ax: 140, ay: 55, d: 0 },
  { cx: 145, cy: 25, rd: 11, ax: 55, ay: 65, d: 0.3 },
  { cx: 100, cy: 75, rd: 12, ax: 180, ay: 55, d: 0.55 },
];

/* ── Connective data ── */
const CONN_BONES = [{ dx: -8, dy: 0, d: 0 }, { dx: 5, dy: -3, d: 0.12 }, { dx: 0, dy: 4, d: 0.25 }];
const CONN_BLOOD = [{ dx: 0, dy: 0, d: 0 }, { dx: 7, dy: -3, d: 0.1 }, { dx: -5, dy: 2, d: 0.2 }];
const CONN_FAT   = [{ dx: -5, dy: -2, d: 0 }, { dx: 7, dy: 2, d: 0.15 }];
const CONN_TENDON = [{ dx: 0, dy: 0, d: 0 }, { dx: 0, dy: 10, d: 0.18 }];

/* ═══════════════════════════════════════════
   Sub-components for each card's visual
   ═══════════════════════════════════════════ */

function EpiVisual() {
  return (
    <div className="ft-epi-stage">
      {EPI_DATA.map((c, i) => (
        <div key={i} className="ft-epi-cell" style={{
          animationDelay: `${c.delay}s`,
          ["--dx" as never]: `${c.dx}px`,
          ["--dr" as never]: `${c.dr}deg`,
        }} />
      ))}
    </div>
  );
}

function MuscleVisual() {
  return (
    <svg viewBox="0 0 240 110" className="ft-muscle-svg">
      <circle cx="14" cy="55" r="3.5" fill="var(--accent)" opacity="0.5" />
      <circle cx="226" cy="55" r="3.5" fill="var(--accent)" opacity="0.5" />
      {MUSCLE_FIBERS.map((f, i) => (
        <path
          key={i}
          className="ft-muscle-fiber"
          d={`M 14 ${f.y} Q 70 ${f.cp1y} 120 ${55 + (f.y - 55) * 0.3} Q 170 ${f.cp2y} 226 ${f.y}`}
          style={{ animationDelay: `${f.d}s` }}
        />
      ))}
    </svg>
  );
}

function NerveVisual() {
  return (
    <svg viewBox="0 0 240 120" className="ft-neuron-svg">
      {NEURONS.map((n, ni) => {
        const hR = n.rd;
        const dendIdx = [0, 1, 2, 3, 4];
        const axonIdx = 5;
        return (
          <g key={ni}>
            {/* Dendrites */}
            {dendIdx.map(di => {
              const v = hexVertex(n.cx, n.cy, hR, di);
              const angle = Math.atan2(v.y - n.cy, v.x - n.cx);
              const len = 16 + (ni * 5) % 8;
              const ex = v.x + Math.cos(angle) * len;
              const ey = v.y + Math.sin(angle) * len;
              const branches = [-0.45, 0, 0.45].map(off => {
                const ba = angle + off;
                const bl = 6 + Math.abs(off) * 3;
                return `${(ex + Math.cos(ba) * bl).toFixed(1)},${(ey + Math.sin(ba) * bl).toFixed(1)}`;
              });
              return (
                <g key={di}>
                  <line x1={v.x} y1={v.y} x2={ex} y2={ey}
                    className="ft-neuron-dendrite"
                    style={{ animationDelay: `${n.d + 0.2 + di * 0.06}s` }}
                  />
                  {branches.map((bp, bi) => {
                    const [bx, by] = bp.split(",").map(Number);
                    return (
                      <line key={bi} x1={ex} y1={ey} x2={bx} y2={by}
                        className="ft-neuron-dendrite"
                        style={{ animationDelay: `${n.d + 0.35 + di * 0.06 + bi * 0.04}s` }}
                      />
                    );
                  })}
                </g>
              );
            })}
            {/* Axon */}
            {(() => {
              const av = hexVertex(n.cx, n.cy, hR, axonIdx);
              const aAngle = Math.atan2(n.ay - n.cy, n.ax - n.cx);
              const axEx = av.x + Math.cos(aAngle) * 55;
              const axEy = av.y + Math.sin(aAngle) * 55;
              const tb = [-0.35, -0.1, 0.15, 0.4].map(off => {
                const ba = aAngle + off;
                const bl = 9 + Math.abs(off) * 4;
                return `${(axEx + Math.cos(ba) * bl).toFixed(1)},${(axEy + Math.sin(ba) * bl).toFixed(1)}`;
              });
              return (
                <g key="axon">
                  <line x1={av.x} y1={av.y} x2={axEx} y2={axEy}
                    className="ft-neuron-axon-line"
                    style={{ animationDelay: `${n.d + 0.5}s` }}
                  />
                  {tb.map((bp, bi) => {
                    const [bx, by] = bp.split(",").map(Number);
                    return (
                      <line key={bi} x1={axEx} y1={axEy} x2={bx} y2={by}
                        className="ft-neuron-dendrite"
                        style={{ animationDelay: `${n.d + 0.75 + bi * 0.05}s` }}
                      />
                    );
                  })}
                  <circle cx={axEx} cy={axEy} r="3"
                    className="ft-neuron-synapse"
                    style={{ animationDelay: `${n.d + 0.95}s` }}
                  />
                </g>
              );
            })()}
            {/* Hex body */}
            <polygon points={hexPoints(n.cx, n.cy, hR)}
              className="ft-neuron-hex"
              style={{ animationDelay: `${n.d}s` }}
            />
            <circle cx={n.cx} cy={n.cy} r={hR * 0.32}
              className="ft-neuron-nucleus"
              style={{ animationDelay: `${n.d + 0.12}s` }}
            />
          </g>
        );
      })}
    </svg>
  );
}

function ConnectiveVisual() {
  return (
    <div className="ft-conn-grid">
      <div className="ft-conn-sub">
        {CONN_BONES.map((b, i) => (
          <div key={i} className="ft-conn-bone" style={{
            animationDelay: `${b.d}s`, ["--dx" as never]: `${b.dx}px`, ["--dy" as never]: `${b.dy}px`,
          }} />
        ))}
        <span className="ft-conn-sub-label">骨</span>
      </div>
      <div className="ft-conn-sub">
        {CONN_TENDON.map((t, i) => (
          <div key={i} className="ft-conn-tendon" style={{
            animationDelay: `${t.d}s`, ["--dx" as never]: `${t.dx}px`, ["--dy" as never]: `${t.dy}px`,
          }} />
        ))}
        <span className="ft-conn-sub-label">肌腱</span>
      </div>
      <div className="ft-conn-sub">
        {CONN_FAT.map((f, i) => (
          <div key={i} className="ft-conn-fat" style={{
            animationDelay: `${f.d}s`, ["--dx" as never]: `${f.dx}px`, ["--dy" as never]: `${f.dy}px`,
          }} />
        ))}
        <span className="ft-conn-sub-label">脂肪</span>
      </div>
      <div className="ft-conn-sub">
        {CONN_BLOOD.map((b, i) => (
          <div key={i} className="ft-conn-blood" style={{
            animationDelay: `${b.d}s`, ["--dx" as never]: `${b.dx}px`, ["--dy" as never]: `${b.dy}px`,
          }} />
        ))}
        <span className="ft-conn-sub-label">血液</span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   Chapter component
   ═══════════════════════════════════════════ */
export default function FourTissues({ step }: ChapterStepProps) {
  const activeIdx = step === 0 ? -1 : step - 1; // step 0 = none active, steps 1-4 = card 0-3

  return (
    <div className="ft-scene">
      <span className="ft-title">人体四种基本组织</span>
      <div className="ft-grid">

        {/* Card 0 — Epithelial */}
        <div className={`ft-card${activeIdx === 0 ? " active" : ""}`}>
          <span className="ft-card-number">1</span>
          <EpiVisual />
          <span className="ft-card-label">上皮组织</span>
          <span className="ft-card-sub">细胞紧密排列 · 保护与分泌</span>
        </div>

        {/* Card 1 — Muscle */}
        <div className={`ft-card${activeIdx === 1 ? " active" : ""}`}>
          <span className="ft-card-number">2</span>
          <MuscleVisual />
          <span className="ft-card-label">肌肉组织</span>
          <span className="ft-card-sub">收缩与舒张 · 产生运动</span>
        </div>

        {/* Card 2 — Nervous */}
        <div className={`ft-card${activeIdx === 2 ? " active" : ""}`}>
          <span className="ft-card-number">3</span>
          <NerveVisual />
          <span className="ft-card-label">神经组织</span>
          <span className="ft-card-sub">感受刺激 · 传导神经冲动</span>
        </div>

        {/* Card 3 — Connective */}
        <div className={`ft-card${activeIdx === 3 ? " active" : ""}`}>
          <span className="ft-card-number">4</span>
          <ConnectiveVisual />
          <span className="ft-card-label">结缔组织</span>
          <span className="ft-card-sub">支持 · 连接 · 保护 · 营养</span>
        </div>

      </div>
    </div>
  );
}
