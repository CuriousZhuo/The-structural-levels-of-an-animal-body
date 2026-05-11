import type { ChapterStepProps } from "../../registry/types";
import "./SkinQuiz.css";

const SYMPTOMS = [
  { label: "疼", d: 0 },
  { label: "流血", d: 0.2 },
  { label: "保护", d: 0.4 },
];

const ANSWERS = [
  { symptom: "疼", tissue: "神经组织", d: 0 },
  { symptom: "流血", tissue: "结缔组织", d: 0.3 },
  { symptom: "保护", tissue: "上皮组织", d: 0.55 },
  { symptom: "鸡皮疙瘩", tissue: "肌肉组织", d: 0.8 },
];

const REVIEW_CHAIN = ["细胞", "组织", "器官", "系统", "人体"];

export default function SkinQuiz({ step }: ChapterStepProps) {
  /* ═══════════════════════════════════════════
     STEP 0 — Skin cut + question
     ═══════════════════════════════════════════ */
  if (step === 0)
    return (
      <div className="sq-scene-0">
        <span className="sq-title">皮肤被划破，含了哪几种组织？</span>
        <div className="sq-skin-diagram">
          {/* Skin cross-section SVG */}
          <svg viewBox="0 0 280 200" className="sq-skin-svg">
            {/* Epidermis layer */}
            <rect x="20" y="40" width="240" height="30" rx="2"
              fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="3 2" />
            <text x="140" y="60" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="14" fill="var(--text-mute)">表皮</text>
            {/* Dermis layer */}
            <rect x="20" y="70" width="240" height="70" rx="2"
              fill="var(--accent-soft)" stroke="var(--rule)" strokeWidth="1.5" strokeDasharray="3 2" opacity="0.7" />
            <text x="140" y="108" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="14" fill="var(--text-faint)">真皮</text>
            {/* Subcutaneous */}
            <rect x="20" y="140" width="240" height="40" rx="2"
              fill="var(--accent-soft)" stroke="var(--rule)" strokeWidth="1.5" strokeDasharray="3 2" opacity="0.4" />
            {/* Cut line */}
            <line x1="140" y1="35" x2="140" y2="170"
              className="sq-skin-cut" />
            {/* Blood drops */}
            <circle cx="148" cy="90" r="5" className="sq-blood-drop" style={{ animationDelay: "0.3s" }} />
            <circle cx="155" cy="105" r="4" className="sq-blood-drop" style={{ animationDelay: "0.5s" }} />
            <circle cx="150" cy="118" r="3.5" className="sq-blood-drop" style={{ animationDelay: "0.7s" }} />
            {/* Pain signal */}
            <line x1="132" y1="74" x2="138" y2="80" stroke="var(--accent)" strokeWidth="2" opacity="0.6" />
            <line x1="138" y1="74" x2="132" y2="80" stroke="var(--accent)" strokeWidth="2" opacity="0.6" />
          </svg>

          {/* Symptom tags */}
          <div className="sq-symptoms">
            {SYMPTOMS.map((s, i) => (
              <div key={i} className="sq-symptom-tag" style={{ animationDelay: `${s.d}s` }}>
                {s.label}
              </div>
            ))}
          </div>

          <span className="sq-question-mark">？</span>
        </div>
      </div>
    );

  /* ═══════════════════════════════════════════
     STEP 1 — Answer reveal
     ═══════════════════════════════════════════ */
  if (step === 1)
    return (
      <div className="sq-scene-1">
        <span className="sq-title">逐一解答</span>
        <div className="sq-answers">
          {ANSWERS.map((a, i) => (
            <div key={i} className="sq-answer-card" style={{ animationDelay: `${a.d}s` }}>
              <span className="sq-answer-symptom">{a.symptom}</span>
              <span className="sq-answer-arrow">→</span>
              <span className="sq-answer-tissue" style={{ animationDelay: `${a.d + 0.15}s` }}>
                {a.tissue}
              </span>
            </div>
          ))}
        </div>
      </div>
    );

  /* ═══════════════════════════════════════════
     STEP 2 — Conclusion: skin = organ
     ═══════════════════════════════════════════ */
  if (step === 2)
    return (
      <div className="sq-scene-2">
        <div className="sq-conclusion">
          <div className="sq-conclusion-tag">皮肤含 4 种组织</div>
          <div className="sq-conclusion-main">皮肤 = 器官</div>
          <div className="sq-conclusion-sub">人体最大的器官</div>
        </div>
        <div className="sq-four-tags">
          {["上皮组织", "结缔组织", "神经组织", "肌肉组织"].map((t, i) => (
            <span key={i} className="sq-tissue-tag" style={{ animationDelay: `${0.5 + i * 0.15}s` }}>
              {t}
            </span>
          ))}
        </div>
      </div>
    );

  /* ═══════════════════════════════════════════
     STEP 3 — Full review + closing
     ═══════════════════════════════════════════ */
  if (step === 3)
    return (
      <div className="sq-scene-3">
        <span className="sq-title">动物体的结构层次</span>
        <div className="sq-review-chain">
          {REVIEW_CHAIN.map((n, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div
                className={`sq-review-node${i === REVIEW_CHAIN.length - 1 ? " final" : ""}`}
                style={{ animationDelay: `${i * 0.25}s` }}
              >
                {n}
              </div>
              {i < REVIEW_CHAIN.length - 1 && (
                <span className="sq-review-arrow">→</span>
              )}
            </div>
          ))}
        </div>
        <div className="sq-review-sub">
          细胞分裂增加数量，细胞分化增加种类<br />
          分化后的细胞形成组织，组织组装成器官<br />
          器官串联成系统，系统协调成人体
        </div>
        <div className="sq-review-end">一级一级组装，不是混在一起</div>
      </div>
    );

  return null;
}
