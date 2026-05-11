import type { ChapterStepProps } from "../../registry/types";
import "./TissuesToOrgans.css";

/* ── Random pile pieces ── */
const PILE_PIECES = [
  { cls: "sq",  x: 0, y: 0 }, { cls: "ci", x: 0, y: 0 }, { cls: "rec", x: 0, y: 0 },
  { cls: "lo",  x: 0, y: 0 }, { cls: "sq", x: 0, y: 0 }, { cls: "ci", x: 0, y: 0 },
  { cls: "rec", x: 0, y: 0 }, { cls: "sq", x: 0, y: 0 }, { cls: "lo", x: 0, y: 0 },
  { cls: "ci",  x: 0, y: 0 }, { cls: "sq", x: 0, y: 0 }, { cls: "rec", x: 0, y: 0 },
];

/* ── Stomach layers ── */
const STOMACH_LAYERS = [
  { name: "黏膜层", tissue: "上皮组织", fn: "分泌胃液", r: 140, d: 0 },
  { name: "黏膜下层", tissue: "结缔组织", fn: "血管·缓冲", r: 110, d: 0.3 },
  { name: "肌肉层", tissue: "肌肉组织", fn: "蠕动·收缩", r: 78, d: 0.6 },
  { name: "浆膜层", tissue: "上皮+结缔", fn: "包裹保护", r: 48, d: 0.9 },
];

/* ── Organ positions on body ── */
const ORGANS = [
  { label: "大脑", cx: 100, cy: 48, r: 8 },
  { label: "眼", cx: 78, cy: 88, r: 5 },
  { label: "甲状腺", cx: 100, cy: 140, r: 5 },
  { label: "心脏", cx: 100, cy: 185, r: 7 },
  { label: "肺", cx: 80, cy: 195, r: 6 },
  { label: "胃", cx: 100, cy: 240, r: 8 },
  { label: "肝", cx: 80, cy: 270, r: 7 },
  { label: "肾", cx: 90, cy: 310, r: 6 },
  { label: "唾液腺", cx: 70, cy: 120, r: 5 },
  { label: "耳", cx: 130, cy: 82, r: 5 },
];

const ORGAN_TAGS = ORGANS.map(o => o.label);

export default function TissuesToOrgans({ step }: ChapterStepProps) {
  /* ═══════════════════════════════════════════
     STEP 0 — Random vs Ordered
     ═══════════════════════════════════════════ */
  if (step === 0)
    return (
      <div className="to-scene-0">
        <span className="to-title">四种组织 → 组装器官</span>
        <div className="to-compare">
          {/* Random pile */}
          <div className="to-panel to-panel-bad">
            <span className="to-panel-label">✕ 随机堆叠</span>
            <div className="to-random-pile">
              {PILE_PIECES.map((p, i) => (
                <div key={i} className={`to-pile-piece ${p.cls}`}
                  style={{ transform: `rotate(${(i * 37) % 360}deg) translate(${(i % 3) * 3}px, ${(i % 4) * 2}px)` }}
                />
              ))}
            </div>
          </div>

          {/* Arrow */}
          <span className="to-vs-arrow">→</span>

          {/* Ordered layers */}
          <div className="to-panel">
            <span className="to-panel-label">✓ 按次序组合</span>
            <div className="to-ordered-layers">
              {["上皮组织", "肌肉组织", "结缔组织", "神经组织"].map((t, i) => (
                <div key={i} className="to-layer-strip"
                  style={{
                    animationDelay: `${0.5 + i * 0.2}s`,
                    opacity: 0.5 + i * 0.15,
                  }}
                >{t}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );

  /* ═══════════════════════════════════════════
     STEP 1 — Stomach cross-section
     ═══════════════════════════════════════════ */
  if (step === 1)
    return (
      <div className="to-scene-1">
        <span className="to-title" style={{ fontSize: 48 }}>胃壁的四层结构</span>
        <div className="to-stomach-diagram">
          {/* Stomach SVG */}
          <svg viewBox="0 0 360 300" className="to-stomach-svg">
            <defs>
              <clipPath id="to-stomach-clip">
                <ellipse cx="180" cy="155" rx="160" ry="135" />
              </clipPath>
            </defs>
            {/* Stomach shape — J-shaped */}
            <path
              d="M 50 80 Q 50 40, 140 40 Q 230 40, 280 80 Q 320 120, 300 200 Q 280 270, 200 270 Q 120 270, 100 220 Q 80 170, 50 80 Z"
              fill="var(--accent-soft)"
              stroke="var(--accent)"
              strokeWidth="3"
              strokeDasharray="5 3"
            />
            {/* Concentric layers inside */}
            {[...STOMACH_LAYERS].reverse().map((l, i) => (
              <ellipse
                key={i}
                cx="180" cy="155"
                rx={l.r} ry={l.r * 0.85}
                className={`to-stomach-ring${l.r >= 78 ? " active" : ""}`}
                style={{ animationDelay: `${l.d}s` }}
              />
            ))}
            {/* Lumen center */}
            <ellipse cx="180" cy="155" rx="36" ry="30"
              fill="var(--shell)" stroke="var(--rule)" strokeWidth="1.5" strokeDasharray="2 2"
            />
            <text x="180" y="160" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="16" fill="var(--text-faint)">胃腔</text>
          </svg>

          {/* Legend */}
          <div className="to-legend">
            {STOMACH_LAYERS.map((l, i) => (
              <div key={i} className="to-legend-item" style={{ animationDelay: `${l.d + 0.3}s` }}>
                <div className="to-legend-dot" />
                <span>{l.name}</span>
                <span className="to-legend-tissue">[{l.tissue}]</span>
                <span style={{ color: "var(--text-faint)", fontSize: 22 }}>— {l.fn}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );

  /* ═══════════════════════════════════════════
     STEP 2 — Stomach in action
     ═══════════════════════════════════════════ */
  if (step === 2)
    return (
      <div className="to-scene-2">
        <span className="to-title" style={{ fontSize: 48 }}>胃的四层协同工作</span>
        <div className="to-stomach-action">
          {/* Animated stomach */}
          <svg viewBox="0 0 320 280" className="to-stomach-animated">
            {/* Outer shape — peristalsis animated */}
            <path className="to-stomach-body"
              d="M 50 70 Q 50 35, 135 35 Q 220 35, 260 75 Q 290 110, 270 185 Q 250 250, 185 250 Q 115 250, 95 205 Q 75 165, 50 70 Z"
            />
            {/* Inner mucosa layer */}
            <path className="to-mucosa-inner"
              d="M 70 85 Q 70 55, 140 55 Q 210 55, 245 85 Q 260 115, 245 175 Q 230 225, 180 225 Q 125 225, 105 190 Q 85 160, 70 85 Z"
            />
            {/* Secretion droplets */}
            {[0, 1, 2, 3, 4].map(i => (
              <circle key={`s-${i}`}
                cx={140 + i * 25} cy={70 + i * 8}
                r={4 + i * 1.2}
                fill="var(--accent)"
                opacity="0"
                style={{ animation: `to-secrete-flow ${1.5 + i * 0.3}s ease-out infinite`, animationDelay: `${i * 0.4}s` }}
              />
            ))}
            {/* Center label */}
            <text x="160" y="150" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="30" fill="var(--accent)" opacity="0.5">胃</text>
          </svg>

          {/* Action labels */}
          <div className="to-action-labels">
            {[
              { label: "黏膜层", desc: "上皮组织分泌胃液" },
              { label: "肌肉层", desc: "肌肉组织蠕动搅拌" },
              { label: "黏膜下层", desc: "结缔组织缓冲支撑" },
              { label: "浆膜层", desc: "包裹保护整个胃" },
            ].map((a, i) => (
              <div key={i}>
                <div className="to-action-item">
                  <div className="to-action-icon" style={{ animationDelay: `${i * 0.3}s` }} />
                  <span>{a.label}</span>
                </div>
                <div className="to-action-desc">{a.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );

  /* ═══════════════════════════════════════════
     STEP 3 — Organ definition + body organs
     ═══════════════════════════════════════════ */
  if (step === 3)
    return (
      <div className="to-scene-3">
        <div className="to-def-card">
          <div className="to-def-title">器官 Organ</div>
          <div className="to-def-desc">
            不同组织按<strong>一定次序</strong>组合<br />
            形成<strong>特定功能</strong>的结构
          </div>
        </div>

        <div className="to-body-organs">
          {/* Body outline */}
          <svg viewBox="0 0 200 500" className="to-body-outline-svg">
            {/* Head */}
            <ellipse cx="100" cy="55" rx="40" ry="48" className="to-body-fill" />
            {/* Neck */}
            <line x1="100" y1="103" x2="100" y2="125" stroke="var(--rule)" strokeWidth="2" strokeDasharray="4 3" />
            {/* Torso */}
            <rect x="55" y="125" width="90" height="160" rx="20" className="to-body-fill" />
            {/* Arms */}
            <rect x="15" y="135" width="40" height="130" rx="14" className="to-body-fill" />
            <rect x="145" y="135" width="40" height="130" rx="14" className="to-body-fill" />
            {/* Legs */}
            <rect x="58" y="290" width="36" height="160" rx="14" className="to-body-fill" />
            <rect x="106" y="290" width="36" height="160" rx="14" className="to-body-fill" />
            {/* Organ dots */}
            {ORGANS.map((o, i) => (
              <circle key={i} cx={o.cx} cy={o.cy} r={o.r}
                className="to-organ-dot"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </svg>

          {/* Organ name tags */}
          <div className="to-organ-names">
            {ORGAN_TAGS.map((t, i) => (
              <span key={i} className="to-organ-tag"
                style={{ animationDelay: `${i * 0.1}s` }}
              >{t}</span>
            ))}
          </div>
        </div>
      </div>
    );

  return null;
}
