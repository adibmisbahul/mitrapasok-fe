import { useState } from "react";
import { AGENT_TASK_META, DONUT_CONFIG } from "../data/dashboard_data";

const FALLBACK_META = {
  color: "var(--mp-text-subtle)",
  stripeColor: "var(--mp-border)",
};

// Largest-remainder method agar jumlah persentase selalu tepat 100%
const computeRoundedPercentages = (items, total) => {
  if (total <= 0) return items.map(() => 0);

  const exact = items.map((item) => (item.count / total) * 100);
  const floored = exact.map((val) => Math.floor(val));
  const remainder = 100 - floored.reduce((sum, val) => sum + val, 0);

  const order = exact
    .map((val, idx) => ({ idx, frac: val - floored[idx] }))
    .sort((a, b) => b.frac - a.frac);

  for (let i = 0; i < remainder; i += 1) {
    floored[order[i % order.length].idx] += 1;
  }
  return floored;
};

const buildSegmentedDonut = (items, total, radius, strokeWidth, gap = 5) => {
  const circumference = 2 * Math.PI * radius;
  const activeCount = items.filter((item) => item.count > 0).length;
  const hasMultiple = activeCount > 1;
  const trim = hasMultiple ? strokeWidth + gap : 0;
  const percentages = computeRoundedPercentages(items, total);

  let cursor = 0;
  return items.map((item, idx) => {
    const rawLength = total > 0 ? (item.count / total) * circumference : 0;
    const isTiny = hasMultiple && rawLength > 0 && rawLength <= trim;
    const dashLength =
      item.count === 0 ? 0 : isTiny ? 0.5 : Math.max(0, rawLength - trim);
    const dashOffset = isTiny
      ? -(cursor + rawLength / 2)
      : -(cursor + (hasMultiple ? trim / 2 : 0));

    cursor += rawLength;
    return {
      ...item,
      percent: percentages[idx],
      circumference,
      dashLength,
      dashOffset,
    };
  });
};

export default function AgentStatusCard({
  tasks = [],
  supplierStats,
  onNavigate,
}) {
  const [metric, setMetric] = useState("count");
  const [activeKey, setActiveKey] = useState(null);

  const normalizedTasks = tasks.map((item) => {
    const meta = AGENT_TASK_META[item.key] || FALLBACK_META;
    return {
      ...item,
      label: item.label || meta.label || item.key,
      color: meta.color,
      stripeColor: meta.stripeColor,
      count: Math.max(0, Number(item.count) || 0),
    };
  });

  const activeSuppliers = supplierStats?.aktif ?? 0;
  const webhookSuppliers = supplierStats?.webhook ?? 0;
  const totalTasks = normalizedTasks.reduce((sum, item) => sum + item.count, 0);

  const segments = buildSegmentedDonut(
    normalizedTasks,
    totalTasks,
    DONUT_CONFIG.agentRadius,
    DONUT_CONFIG.agentStroke,
    DONUT_CONFIG.agentGap,
  );
  const donePercent = segments.find((seg) => seg.key === "done")?.percent || 0;
  const highlighted = segments.find((seg) => seg.key === activeKey) || null;

  return (
    <section className="mp-card mp-agent-card" aria-label="Status Tugas Agen">
      <div className="mp-card__head mp-agent-head">
        <div className="mp-title-wrap">
          <h2 className="mp-card__title">Status Agen</h2>
          <button
            type="button"
            className="mp-supplier-pill"
            onClick={() => onNavigate("suppliers")}
            title={`${activeSuppliers} pemasok aktif · ${webhookSuppliers} terhubung webhook`}
          >
            {activeSuppliers} pemasok
          </button>
        </div>

        <div
          className="mp-metric-toggle"
          role="group"
          aria-label="Format angka status agen"
        >
          <button
            type="button"
            onClick={() => setMetric("count")}
            aria-pressed={metric === "count"}
            className={`mp-metric-toggle__btn ${
              metric === "count" ? "mp-metric-toggle__btn--active" : ""
            }`}
            title="Tampilkan jumlah tugas"
          >
            Σ
          </button>
          <button
            type="button"
            onClick={() => setMetric("percent")}
            aria-pressed={metric === "percent"}
            className={`mp-metric-toggle__btn ${
              metric === "percent" ? "mp-metric-toggle__btn--active" : ""
            }`}
            title="Tampilkan persentase"
          >
            %
          </button>
        </div>
      </div>

      {segments.length > 0 ? (
        <div className="mp-agent-body">
          <div className="mp-agent-donut-wrap">
            <div className="mp-agent-donut">
              <svg
                viewBox="0 0 100 100"
                className="mp-agent-donut__svg"
                aria-hidden="true"
              >
                <circle
                  cx="50"
                  cy="50"
                  r={DONUT_CONFIG.agentRadius}
                  fill="none"
                  strokeWidth={DONUT_CONFIG.agentStroke}
                  style={{ stroke: "var(--mp-bg)" }}
                />
                <g transform="rotate(-90 50 50)">
                  {segments.map(
                    (seg) =>
                      seg.count > 0 && (
                        <circle
                          key={seg.key}
                          cx="50"
                          cy="50"
                          r={DONUT_CONFIG.agentRadius}
                          fill="none"
                          strokeWidth={DONUT_CONFIG.agentStroke}
                          strokeLinecap="round"
                          strokeDasharray={`${seg.dashLength} ${seg.circumference}`}
                          strokeDashoffset={seg.dashOffset}
                          className="mp-agent-arc"
                          style={{
                            stroke: seg.color,
                            opacity:
                              activeKey && activeKey !== seg.key ? 0.28 : 1,
                          }}
                          onMouseEnter={() => setActiveKey(seg.key)}
                          onMouseLeave={() => setActiveKey(null)}
                          onClick={() => onNavigate("agent")}
                        />
                      ),
                  )}
                </g>
              </svg>

              <div className="mp-agent-donut__center">
                <span className="mp-agent-donut__value">
                  {metric === "count" ? totalTasks : `${donePercent}%`}
                </span>
                <span className="mp-agent-donut__label">
                  {metric === "count" ? "tugas" : "selesai"}
                </span>
              </div>

              {highlighted && (
                <div className="mp-agent-tooltip" role="status">
                  <span
                    className="mp-agent-tooltip__dot"
                    style={{ backgroundColor: highlighted.color }}
                  />
                  <span>
                    {highlighted.label}: {highlighted.count} (
                    {highlighted.percent}%)
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="mp-agent-bars">
            {segments.map((seg) => (
              <button
                key={seg.key}
                type="button"
                className={`mp-agent-bar-item ${
                  activeKey && activeKey !== seg.key
                    ? "mp-agent-bar-item--dim"
                    : ""
                }`}
                onMouseEnter={() => setActiveKey(seg.key)}
                onMouseLeave={() => setActiveKey(null)}
                onFocus={() => setActiveKey(seg.key)}
                onBlur={() => setActiveKey(null)}
                onClick={() => onNavigate("agent")}
              >
                <div className="mp-agent-bar-item__head">
                  <span className="mp-agent-bar-item__label">{seg.label}</span>
                  <span className="mp-agent-bar-item__val">
                    {metric === "count" ? (
                      <>
                        <strong>{seg.count}</strong>/{totalTasks}
                      </>
                    ) : (
                      <strong>{seg.percent}%</strong>
                    )}
                  </span>
                </div>
                <div className="mp-agent-track">
                  <div
                    className="mp-agent-fill"
                    style={{
                      width: `${seg.percent}%`,
                      backgroundImage: `repeating-linear-gradient(-45deg, ${seg.color} 0px, ${seg.color} 3px, ${seg.stripeColor} 3px, ${seg.stripeColor} 6px)`,
                    }}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <p className="mp-card-empty">Belum ada tugas agen.</p>
      )}
    </section>
  );
}
