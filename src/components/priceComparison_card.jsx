import { useMemo, useState } from "react";
import {
  formatCompactRupiah,
  formatRupiah,
  toFiniteNumber,
} from "../data/formatters";

const toValidPrice = (value) => {
  const num = toFiniteNumber(value);
  return num !== null && num >= 0 ? num : null;
};

const resolveLegendLabel = (items, slotKey, fallback) => {
  const names = [
    ...new Set(items.map((item) => item[slotKey]?.nama).filter(Boolean)),
  ];
  return names.length === 1 ? names[0] : fallback;
};

const buildPriceComparisonData = (items, mode) => {
  const series = items.map((item) => {
    const supplierA =
      item.pemasokA && toValidPrice(item.pemasokA.harga) !== null
        ? { ...item.pemasokA, harga: toValidPrice(item.pemasokA.harga) }
        : null;
    const supplierB =
      item.pemasokB && toValidPrice(item.pemasokB.harga) !== null
        ? { ...item.pemasokB, harga: toValidPrice(item.pemasokB.harga) }
        : null;
    const candidates = [supplierA, supplierB].filter(Boolean);
    const cheapest =
      candidates.length > 0
        ? candidates.reduce((best, curr) =>
            curr.harga < best.harga ? curr : best,
          )
        : null;
    const marketPrice = toValidPrice(item.marketOnline);

    if (mode === "suppliers") {
      const bars = [];
      if (supplierA) {
        bars.push({
          key: "a",
          label: supplierA.nama || "Pemasok A",
          harga: supplierA.harga,
          color: "var(--mp-primary)",
        });
      }
      if (supplierB) {
        bars.push({
          key: "b",
          label: supplierB.nama || "Pemasok B",
          harga: supplierB.harga,
          color: "var(--mp-info)",
        });
      }
      const diff =
        supplierA && supplierB
          ? Math.abs(supplierA.harga - supplierB.harga)
          : null;

      return {
        ...item,
        bars,
        diff,
        diffKind: "compare",
        cheapestPrice: cheapest?.harga ?? null,
        marketPrice,
      };
    }

    const bars = [];
    if (cheapest) {
      bars.push({
        key: "best",
        label: `Termurah (${cheapest.nama || "Pemasok"})`,
        harga: cheapest.harga,
        color: "var(--mp-primary)",
      });
    }
    if (marketPrice !== null) {
      bars.push({
        key: "market",
        label: "Market Online",
        harga: marketPrice,
        color: "var(--mp-text-subtle)",
      });
    }

    const diff =
      cheapest && marketPrice !== null ? marketPrice - cheapest.harga : null;

    return {
      ...item,
      bars,
      diff,
      diffKind: "market",
      cheapestPrice: cheapest?.harga ?? null,
      marketPrice,
    };
  });

  const rawMax = Math.max(
    0,
    ...series.flatMap((item) => item.bars.map((bar) => bar.harga)),
  );
  const maxChartPrice = rawMax > 0 ? Math.ceil(rawMax / 10000) * 10000 : 50000;
  const ticks = [maxChartPrice, Math.round(maxChartPrice / 2), 0];

  const comparableMarket = series.filter(
    (item) => item.cheapestPrice !== null && item.marketPrice !== null,
  );
  const { totalCheapest, totalMarket } = comparableMarket.reduce(
    (acc, item) => ({
      totalCheapest: acc.totalCheapest + item.cheapestPrice,
      totalMarket: acc.totalMarket + item.marketPrice,
    }),
    { totalCheapest: 0, totalMarket: 0 },
  );

  const hasMarketData = comparableMarket.length > 0 && totalMarket > 0;
  const marketSavingPct = hasMarketData
    ? Math.round(((totalMarket - totalCheapest) / totalMarket) * 100)
    : null;

  return { series, maxChartPrice, ticks, marketSavingPct, hasMarketData };
};

const formatDiffText = (activeItem) => {
  if (activeItem.diff === null) return "data pembanding belum lengkap";
  if (activeItem.diffKind === "compare") {
    return `selisih ${formatRupiah(activeItem.diff)}`;
  }
  if (activeItem.diff > 0) {
    return `hemat ${formatRupiah(activeItem.diff)}`;
  }
  if (activeItem.diff < 0) {
    return `lebih mahal ${formatRupiah(Math.abs(activeItem.diff))}`;
  }
  return "setara market";
};

const formatSavingBadge = (pct) => {
  if (pct === null) return null;
  if (pct > 0) return `Hemat ~${pct}%`;
  if (pct < 0) return `+${Math.abs(pct)}% vs market`;
  return "Setara market";
};

export default function PriceComparisonCard({ items = [], onNavigate }) {
  const [mode, setMode] = useState("suppliers");
  const [hoveredId, setHoveredId] = useState(null);

  const { series, maxChartPrice, ticks, marketSavingPct } = useMemo(
    () => buildPriceComparisonData(items, mode),
    [items, mode],
  );
  const activeItem = series.find((item) => item.id === hoveredId) || null;
  const savingBadgeText =
    mode === "market" ? formatSavingBadge(marketSavingPct) : null;

  const legendItems =
    mode === "suppliers"
      ? [
          {
            key: "supplier-a",
            label: resolveLegendLabel(items, "pemasokA", "Pemasok A"),
            color: "var(--mp-primary)",
          },
          {
            key: "supplier-b",
            label: resolveLegendLabel(items, "pemasokB", "Pemasok B"),
            color: "var(--mp-info)",
          },
        ]
      : [
          {
            key: "best",
            label: "Pemasok Termurah",
            color: "var(--mp-primary)",
          },
          {
            key: "market",
            label: "Market Online",
            color: "var(--mp-text-subtle)",
          },
        ];

  return (
    <section className="mp-card mp-price-card" aria-label="Perbandingan Harga">
      <div className="mp-card__head">
        <div className="mp-title-wrap">
          <h2 className="mp-card__title">Perbandingan Harga</h2>
          {savingBadgeText && (
            <span className="mp-saving-pill">{savingBadgeText}</span>
          )}
        </div>

        <div
          className="mp-mode-switch"
          role="group"
          aria-label="Mode perbandingan harga"
        >
          <button
            type="button"
            onClick={() => setMode("suppliers")}
            aria-pressed={mode === "suppliers"}
            className={`mp-mode-switch__btn ${
              mode === "suppliers" ? "mp-mode-switch__btn--active" : ""
            }`}
          >
            Antar Pemasok
          </button>
          <button
            type="button"
            onClick={() => setMode("market")}
            aria-pressed={mode === "market"}
            className={`mp-mode-switch__btn ${
              mode === "market" ? "mp-mode-switch__btn--active" : ""
            }`}
          >
            vs Market Online
          </button>
        </div>
      </div>

      {series.length > 0 ? (
        <>
          <div className="mp-price-subbar">
            <div className="mp-price-legend">
              {legendItems.map((entry) => (
                <span key={entry.key} className="mp-price-legend__item">
                  <span
                    className="mp-legend-dot"
                    style={{ backgroundColor: entry.color }}
                  />
                  {entry.label}
                </span>
              ))}
            </div>

            <p className="mp-price-readout">
              {activeItem ? (
                <>
                  <strong>
                    {activeItem.namaLengkap}/{activeItem.satuan}:
                  </strong>{" "}
                  {activeItem.bars
                    .map((bar) => formatRupiah(bar.harga))
                    .join(" vs ")}{" "}
                  <span className="mp-price-readout__diff">
                    ({formatDiffText(activeItem)})
                  </span>
                </>
              ) : (
                "Arahkan kursor ke batang untuk cek selisih"
              )}
            </p>
          </div>

          <div
            className="mp-price-grid-wrap"
            style={{ "--mp-bar-count": series.length }}
          >
            <div className="mp-price-yaxis" aria-hidden="true">
              {ticks.map((tick, idx) => (
                <span key={`price-tick-${idx}`}>
                  {formatCompactRupiah(tick)}
                </span>
              ))}
            </div>

            <div className="mp-price-plot">
              <div className="mp-price-gridlines" aria-hidden="true">
                {ticks.map((tick, idx) => (
                  <span
                    key={`price-grid-${idx}`}
                    className={`mp-gridline ${
                      tick === 0 ? "mp-gridline--base" : ""
                    }`}
                  />
                ))}
              </div>

              <div className="mp-price-cols">
                {series.map((item) => {
                  const isDimmed = hoveredId && hoveredId !== item.id;
                  const summaryPrices = item.bars
                    .map((bar) => `${bar.label} ${formatRupiah(bar.harga)}`)
                    .join(", ");

                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`mp-price-col ${
                        isDimmed ? "mp-price-col--dim" : ""
                      }`}
                      onMouseEnter={() => setHoveredId(item.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onFocus={() => setHoveredId(item.id)}
                      onBlur={() => setHoveredId(null)}
                      onClick={() => onNavigate("suppliers")}
                      aria-label={`${item.namaLengkap} per ${item.satuan}: ${summaryPrices}. Klik untuk buka Pemasok & Katalog.`}
                    >
                      {item.bars.map((bar) => {
                        const heightPct =
                          maxChartPrice > 0
                            ? Math.max(4, (bar.harga / maxChartPrice) * 100)
                            : 0;
                        return (
                          <span
                            key={bar.key}
                            className="mp-price-bar"
                            style={{
                              height: `${heightPct}%`,
                              backgroundColor: bar.color,
                            }}
                          />
                        );
                      })}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mp-price-xaxis">
              {series.map((item) => (
                <span
                  key={item.id}
                  className={`mp-price-xlabel ${
                    hoveredId === item.id ? "mp-price-xlabel--active" : ""
                  }`}
                  title={`${item.namaLengkap} (${item.satuan})`}
                >
                  {item.nama}
                </span>
              ))}
            </div>
          </div>
        </>
      ) : (
        <p className="mp-card-empty">Belum ada data perbandingan harga.</p>
      )}
    </section>
  );
}
