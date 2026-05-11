import type { ChapterStepProps } from "../../registry/types";
import "./OrgansToSystems.css";

/* ── Data ── */
const CHAIN_ORGANS = ["口腔", "咽", "食管", "胃", "小肠", "大肠"];

const DIGESTIVE_ORGANS = [
  { name: "口腔", d: 0 },
  { name: "咽", d: 0.2 },
  { name: "食管", d: 0.4 },
  { name: "胃", d: 0.55 },
  { name: "小肠", d: 0.7 },
  { name: "大肠", d: 0.85 },
  { name: "肝", d: 1.0 },
  { name: "胰", d: 1.1 },
];

const EIGHT_SYSTEMS = [
  { name: "消化系统", d: 0 },
  { name: "运动系统", d: 0.1 },
  { name: "呼吸系统", d: 0.2 },
  { name: "循环系统", d: 0.3 },
  { name: "泌尿系统", d: 0.4 },
  { name: "神经系统", d: 0.5 },
  { name: "内分泌系统", d: 0.6 },
  { name: "生殖系统", d: 0.7 },
];

const HIERARCHY = [
  { label: "细胞", width: 180, d: 0 },
  { label: "组织", width: 280, d: 0.25 },
  { label: "器官", width: 380, d: 0.5 },
  { label: "系统", width: 500, d: 0.75 },
  { label: "人体", width: 640, d: 1.0 },
];

export default function OrgansToSystems({ step }: ChapterStepProps) {
  /* ═══════════════════════════════════════════
     STEP 0 — Single organ → chain → system
     ═══════════════════════════════════════════ */
  if (step === 0)
    return (
      <div className="os-scene-0">
        <span className="os-title">多个器官 → 按次序组合</span>
        <div className="os-chain">
          {CHAIN_ORGANS.map((org, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div className="os-chain-node" style={{ animationDelay: `${i * 0.15}s` }}>
                {org}
              </div>
              {i < CHAIN_ORGANS.length - 1 && (
                <span className="os-chain-arrow" style={{ animationDelay: `${i * 0.15 + 0.1}s` }}>→</span>
              )}
            </div>
          ))}
        </div>
        <span className="os-big-arrow">↓</span>
        <div className="os-result-badge">系统</div>
      </div>
    );

  /* ═══════════════════════════════════════════
     STEP 1 — Digestive system pipeline
     ═══════════════════════════════════════════ */
  if (step === 1)
    return (
      <div className="os-scene-1">
        <span className="os-title">消化系统 · 流水线</span>
        <div className="os-pipeline">
          <div className="os-pipe-row">
            {DIGESTIVE_ORGANS.map((o, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div className="os-pipe-organ" style={{ animationDelay: `${o.d}s` }}>
                  {o.name}
                </div>
                {i < DIGESTIVE_ORGANS.length - 1 && (
                  <span className="os-pipe-arrow" style={{ animationDelay: `${o.d + 0.08}s` }}>→</span>
                )}
              </div>
            ))}
          </div>
          <div className="os-pipe-flow" />
          <div className="os-pipe-result">
            食物入口 → 消化吸收 → 营养入体
          </div>
        </div>
      </div>
    );

  /* ═══════════════════════════════════════════
     STEP 2 — 8 systems grid
     ═══════════════════════════════════════════ */
  if (step === 2)
    return (
      <div className="os-scene-2">
        <span className="os-title">人体八大系统</span>
        <div className="os-systems-grid">
          {EIGHT_SYSTEMS.map((s, i) => (
            <div key={i} className="os-sys-card" style={{ animationDelay: `${s.d}s` }}>
              {s.name}
            </div>
          ))}
        </div>
        <div className="os-footer-text">
          分工合作，协调配合 —— 你才能好好活着
        </div>
      </div>
    );

  /* ═══════════════════════════════════════════
     STEP 3 — Hierarchy pyramid
     ═══════════════════════════════════════════ */
  if (step === 3)
    return (
      <div className="os-scene-3">
        <span className="os-title">结构层次</span>
        <div className="os-pyramid">
          {HIERARCHY.map((h, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div className="os-pyramid-level" style={{ animationDelay: `${h.d}s` }}>
                <span className="os-pyramid-label" style={{ width: 70 }}>第{i + 1}级</span>
                <div className="os-pyramid-bar" style={{ width: h.width }}>
                  {h.label}
                </div>
              </div>
              {i < HIERARCHY.length - 1 && (
                <span className="os-pyramid-arrow" style={{ animationDelay: `${h.d + 0.15}s`, margin: "2px 0" }}>↑</span>
              )}
            </div>
          ))}
        </div>
      </div>
    );

  /* ═══════════════════════════════════════════
     STEP 4 — Final punchline
     ═══════════════════════════════════════════ */
  if (step === 4)
    return (
      <div className="os-scene-4">
        <div className="os-final-hierarchy">
          {["细胞", "组织", "器官", "系统", "人体"].map((l, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 28 }}>
              <div className={`os-final-level${i === 4 ? " accent" : ""}`}
                style={{ animationDelay: `${i * 0.2}s` }}
              >
                {l}
              </div>
              {i < 4 && (
                <span className="os-final-arrow" style={{ animationDelay: `${i * 0.2 + 0.1}s` }}>→</span>
              )}
            </div>
          ))}
        </div>
        <div className="os-punch">一级一级组装，不是混在一起</div>
      </div>
    );

  return null;
}
