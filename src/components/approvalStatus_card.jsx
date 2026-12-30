import {
  APPROVAL_DONUT_ORDER,
  APPROVAL_STATUS_META,
  DONUT_CONFIG,
} from "../data/dashboard_data";

const FALLBACK_COLOR = "var(--mp-text-subtle)";

const enrichApprovals = (items = []) =>
  items.map((item) => {
    const meta = APPROVAL_STATUS_META[item.key];
    return {
      ...item,
      label: item.label || meta?.label || item.key,
      color: meta?.color || FALLBACK_COLOR,
      count: Math.max(0, Number(item.count) || 0),
    };
  });

const buildApprovalSegments = (items, total, radius) => {
  const circumference = 2 * Math.PI * radius;

  // Tampilkan sesuai urutan standar, lalu tambahkan status baru jika ada
  const ordered = [
    ...APPROVAL_DONUT_ORDER.map((key) =>
      items.find((item) => item.key === key),
    ).filter(Boolean),
    ...items.filter((item) => !APPROVAL_DONUT_ORDER.includes(item.key)),
  ];

  let offset = 0;
  return ordered.map((item) => {
    const length = total > 0 ? (item.count / total) * circumference : 0;
    const segment = { ...item, length, offset, circumference };
    offset += length;
    return segment;
  });
};

export default function ApprovalStatusCard({
  approvals = [],
  lowStockCount = 0,
  onNavigate,
}) {
  const items = enrichApprovals(approvals);
  const total = items.reduce((sum, item) => sum + item.count, 0);
  const pending = items.find((item) => item.key === "pending")?.count || 0;
  const approved = items.find((item) => item.key === "approved")?.count || 0;
  const approvedPercent = total > 0 ? Math.round((approved / total) * 100) : 0;
  const segments = buildApprovalSegments(
    items,
    total,
    DONUT_CONFIG.approvalRadius,
  );

  return (
    <section
      className="mp-card mp-approval-card"
      aria-label="Status Persetujuan"
    >
      <div className="mp-card__head">
        <h2 className="mp-card__title">Status Persetujuan</h2>
        <button
          type="button"
          className="mp-stock-badge"
          onClick={() => onNavigate("inventory")}
          title="Lihat bahan baku yang stoknya menipis"
        >
          Stok menipis: {lowStockCount}
        </button>
      </div>

      {items.length > 0 ? (
        <div className="mp-approval-body">
          <div className="mp-donut-col">
            <div className="mp-donut">
              <svg
                viewBox="0 0 100 100"
                className="mp-donut__svg"
                aria-hidden="true"
              >
                <circle
                  cx="50"
                  cy="50"
                  r={DONUT_CONFIG.approvalRadius}
                  fill="none"
                  strokeWidth={DONUT_CONFIG.approvalStroke}
                  style={{ stroke: "var(--mp-border)" }}
                />
                <g transform="rotate(-90 50 50)">
                  {segments.map(
                    (seg) =>
                      seg.count > 0 && (
                        <circle
                          key={seg.key}
                          cx="50"
                          cy="50"
                          r={DONUT_CONFIG.approvalRadius}
                          fill="none"
                          strokeWidth={DONUT_CONFIG.approvalStroke}
                          strokeDasharray={`${seg.length} ${seg.circumference}`}
                          strokeDashoffset={-seg.offset}
                          style={{ stroke: seg.color }}
                        />
                      ),
                  )}
                </g>
              </svg>
              <div className="mp-donut__center">
                <span className="mp-donut__pct">{approvedPercent}%</span>
              </div>
            </div>
            <p className="mp-donut__caption">{pending} perlu tindakan</p>
          </div>

          <ul className="mp-approval-legend">
            {items.map((item) => (
              <li key={item.key}>
                <button
                  type="button"
                  className="mp-legend-row"
                  onClick={() => onNavigate("po")}
                  style={{
                    borderBottomColor:
                      item.count > 0 ? item.color : "var(--mp-border)",
                  }}
                >
                  <span className="mp-legend-row__left">
                    <span
                      className="mp-legend-dot"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="mp-legend-row__label">{item.label}</span>
                  </span>
                  <span className="mp-legend-row__count">{item.count}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mp-card-empty">Belum ada data persetujuan.</p>
      )}
    </section>
  );
}
