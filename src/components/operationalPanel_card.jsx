import { useMemo, useRef, useState } from "react";
import { LOG_ACTOR_META, PANEL_TABS, PO_STATUS_META } from "../data/dashboard_data";
import { formatCompactRupiah, formatRupiah } from "../data/formatters";
import { useEffect } from "react";
import axios from "axios";



const computeNiceMax = (rawMax) => {
  if (rawMax <= 0) return 1_000_000;
  const halfStep = rawMax / 2;
  const magnitude = 10 ** Math.floor(Math.log10(halfStep));
  const residual = halfStep / magnitude;

  let niceHalf;
  if (residual <= 1) niceHalf = 1 * magnitude;
  else if (residual <= 2) niceHalf = 2 * magnitude;
  else if (residual <= 4) niceHalf = 4 * magnitude;
  else if (residual <= 5) niceHalf = 5 * magnitude;
  else if (residual <= 8) niceHalf = 8 * magnitude;
  else niceHalf = 10 * magnitude;

  return niceHalf * 2;
};

const buildTrendData = (series = []) => {
  const validSeries = series.filter(
    (item) => item && Number.isFinite(Number(item.total)),
  );
  const rawMax = Math.max(0, ...validSeries.map((item) => Number(item.total)));
  const max = computeNiceMax(rawMax);
  const ticks = [max, Math.round(max / 2), 0];
  const avg =
    validSeries.length > 0
      ? Math.round(
          validSeries.reduce((sum, item) => sum + Number(item.total), 0) /
            validSeries.length,
        )
      : 0;
  const points = validSeries.map((item, idx) => {
    const total = Number(item.total);
    return {
      ...item,
      total,
      x: validSeries.length > 1 ? (idx / (validSeries.length - 1)) * 100 : 50,
      y: max > 0 ? 100 - (total / max) * 100 : 100,
    };
  });

  const linePoints = points.map((pt) => `${pt.x},${pt.y}`).join(" ");
  const areaPoints =
    points.length > 0
      ? `${points[0].x},100 ${linePoints} ${points[points.length - 1].x},100`
      : "";

  return { ticks, avg, points, linePoints, areaPoints };
};

const matchesQuery = (fields, normalizedQuery) => {
  if (!normalizedQuery) return true;
  return fields.some((field) =>
    String(field ?? "")
      .toLowerCase()
      .includes(normalizedQuery),
  );
};

function PanelEmpty({ text }) {
  return <p className="mp-panel-empty">{text}</p>;
}

function CatalogTab({ rows, isFiltered, panelId, tabId }) {
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const token = localStorage.getItem("token")

  const getData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.get("http://localhost:3000/api/stock",{
      headers: {
      Authorization: `Bearer ${token}`
        }
      });
      // console.log(response)
      // Menangani respons berupa array langsung atau dibungkus properti `data`
      const rawItems = Array.isArray(response.data)
        ? response.data
        : response.data?.data ?? [];

      const normalizedRows = rawItems.map((item) => ({
        id: item.id,
        nama: item.nama,
        satuan: item.satuan,
        stok: Number(item.stok ?? 0),
        stokMin: Number(item.stokMinimum ?? item.stokMin ?? 0),
        menipis:
          typeof item.menipis === "boolean"
            ? item.menipis
            : Number(item.stok ?? 0) < Number(item.stokMinimum ?? item.stokMin ?? 0),
        hargaTermurah: item.hargaTermurah ?? null,
        pemasok: item.pemasok ?? "-",
        lamaKirim: item.lamaKirim ?? "-",
      }));

      setData(normalizedRows);
    } catch (err) {
      setError(err.message || "Gagal memuat data stok.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getData();
  }, []);

  // Gunakan `data` dari API jika tersedia; jika `rows` dikirim eksplisit sebagai prop, pakai `rows`
  const displayRows = rows && rows.length > 0 ? rows : data;

  return (
    <div
      id={panelId}
      role="tabpanel"
      aria-labelledby={tabId}
      className="mp-panel-scroll"
    >
      {isLoading ? (
        <PanelEmpty text="Memuat data stok bahan baku..." />
      ) : error ? (
        <PanelEmpty text={`Terjadi kesalahan: ${error}`} />
      ) : displayRows.length > 0 ? (
        <table className="mp-table">
          <colgroup>
            <col style={{ width: "27%" }} />
            <col style={{ width: "23%" }} />
            <col style={{ width: "18%" }} />
            <col style={{ width: "22%" }} />
            <col style={{ width: "10%" }} />
          </colgroup>
          <thead>
            <tr>
              <th>Bahan Baku</th>
              <th>Stok / Min</th>
              <th>Harga Termurah</th>
              <th>Pemasok</th>
              <th className="mp-ta-right">Kirim</th>
            </tr>
          </thead>
          <tbody>
            {displayRows.map((row) => {
              const isLow =
                typeof row.menipis === "boolean"
                  ? row.menipis
                  : row.stok < row.stokMin;

              return (
                <tr key={row.id}>
                  <td className="mp-td-strong" title={`${row.nama} (${row.satuan})`}>
                    {row.nama} <span className="mp-td-muted">({row.satuan})</span>
                  </td>
                  <td>
                    <span className="mp-stock-cell">
                      <span className="mp-td-num">
                        {row.stok}/{row.stokMin}
                      </span>
                      <span
                        className={`mp-pill mp-pill--stock ${
                          isLow ? "mp-pill--pending" : "mp-pill--success"
                        }`}
                      >
                        {isLow ? "Menipis" : "Aman"}
                      </span>
                    </span>
                  </td>
                  <td className="mp-td-num mp-td-strong">
                    {typeof row.hargaTermurah === "number"
                      ? formatRupiah(row.hargaTermurah)
                      : "-"}
                  </td>
                  <td title={row.pemasok}>{row.pemasok}</td>
                  <td className="mp-ta-right mp-td-muted">
                    {typeof row.lamaKirim === "number"
                      ? `${row.lamaKirim} hari`
                      : row.lamaKirim}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <PanelEmpty
          text={
            isFiltered
              ? "Tidak ada bahan baku yang cocok dengan pencarian."
              : "Data katalog bahan baku belum tersedia."
          }
        />
      )}
    </div>
  );
}

function HistoryTab({ rows, isFiltered, panelId, tabId }) {
  return (
    <div
      id={panelId}
      role="tabpanel"
      aria-labelledby={tabId}
      className="mp-panel-scroll"
    >
      {rows.length > 0 ? (
        <table className="mp-table">
          <colgroup>
            <col style={{ width: "18%" }} />
            <col style={{ width: "21%" }} />
            <col style={{ width: "18%" }} />
            <col style={{ width: "15%" }} />
            <col style={{ width: "14%" }} />
            <col style={{ width: "14%" }} />
          </colgroup>
          <thead>
            <tr>
              <th>Nomor PO</th>
              <th>Pemasok</th>
              <th>Metode</th>
              <th className="mp-ta-right">Total</th>
              <th>Tanggal</th>
              <th className="mp-ta-right">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((po) => {
              const statusMeta =
                PO_STATUS_META[po.status] || PO_STATUS_META.pending;
              return (
                <tr key={po.id}>
                  <td className="mp-td-strong mp-td-num">{po.nomor}</td>
                  <td title={po.pemasok}>{po.pemasok}</td>
                  <td className="mp-td-muted" title={po.metodeBayar}>
                    {po.metodeBayar}
                  </td>
                  <td className="mp-ta-right mp-td-num mp-td-strong">
                    {formatRupiah(po.total)}
                  </td>
                  <td className="mp-td-muted">{po.tanggal}</td>
                  <td className="mp-ta-right">
                    <span
                      className={`mp-pill mp-pill--status mp-pill--${statusMeta.tone}`}
                    >
                      {statusMeta.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <PanelEmpty
          text={
            isFiltered
              ? "Tidak ada riwayat PO yang cocok dengan pencarian."
              : "Belum ada riwayat PO."
          }
        />
      )}
    </div>
  );
}

function TrendTab({ trendData, panelId, tabId }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const activePoint =
    hoveredIdx !== null ? trendData.points[hoveredIdx] || null : null;

  return (
    <div
      id={panelId}
      role="tabpanel"
      aria-labelledby={tabId}
      className="mp-trend-wrap"
    >
      <div className="mp-trend-subbar">
        <span className="mp-trend-caption">
          Total Belanja PO per Minggu (PO + Item PO)
        </span>
        <span className="mp-trend-readout">
          {activePoint ? (
            <>
              <strong>{activePoint.label}:</strong>{" "}
              {formatRupiah(activePoint.total)}
            </>
          ) : (
            "Arahkan kursor ke titik grafik"
          )}
        </span>
      </div>

      {trendData.points.length > 0 ? (
        <div className="mp-trend-grid">
          <div className="mp-trend-yaxis" aria-hidden="true">
            {trendData.ticks.map((tick, idx) => (
              <span key={`trend-tick-${idx}`}>{formatCompactRupiah(tick)}</span>
            ))}
          </div>

          <div className="mp-trend-plot">
            <div className="mp-trend-gridlines" aria-hidden="true">
              {trendData.ticks.map((tick, idx) => (
                <span
                  key={`trend-grid-${idx}`}
                  className={`mp-gridline ${
                    tick === 0 ? "mp-gridline--base" : ""
                  }`}
                />
              ))}
            </div>

            <div className="mp-trend-canvas">
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="mp-trend-svg"
                aria-hidden="true"
              >
                {trendData.points.length > 1 && (
                  <>
                    <polygon
                      points={trendData.areaPoints}
                      style={{ fill: "var(--mp-primary-soft-strong)" }}
                    />
                    <polyline
                      points={trendData.linePoints}
                      fill="none"
                      strokeWidth="2.5"
                      vectorEffect="non-scaling-stroke"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      style={{ stroke: "var(--mp-primary)" }}
                    />
                  </>
                )}
              </svg>

              {trendData.points.map((pt, idx) => (
                <button
                  key={`${pt.label}-${idx}`}
                  type="button"
                  className={`mp-trend-dot ${
                    hoveredIdx === idx ? "mp-trend-dot--active" : ""
                  }`}
                  style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onFocus={() => setHoveredIdx(idx)}
                  onBlur={() => setHoveredIdx(null)}
                  aria-label={`${pt.label}: ${formatRupiah(pt.total)}`}
                />
              ))}
            </div>
          </div>

          <div className="mp-trend-xaxis">
            {trendData.points.map((pt, idx) => (
              <span
                key={`label-${pt.label}-${idx}`}
                className={`mp-trend-xlabel ${
                  hoveredIdx === idx ? "mp-trend-xlabel--active" : ""
                }`}
                style={{ left: `${pt.x}%` }}
              >
                {pt.label}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <PanelEmpty text="Belum ada data tren belanja mingguan." />
      )}
    </div>
  );
}

const formatLogValue = (value) => {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "object") {
    if (Array.isArray(value)) {
      return value.map(formatLogValue).join(", ");
    }
    return Object.entries(value)
      .map(
        ([key, val]) =>
          `${key}: ${
            typeof val === "object" && val !== null ? JSON.stringify(val) : (val ?? "-")
          }`,
      )
      .join(", ");
  }
  return String(value);
};

function LogsTab({ isFiltered, panelId, tabId }) {
  const token = localStorage.getItem("token");
  const [logs, setLogs] = useState([]);

  const getLogActivity = async () => {
    try {
      const response = await axios.get("http://localhost:3000/api/logs", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = Array.isArray(response.data)
        ? response.data
        : (response.data?.data ?? []);
      setLogs(data);
    } catch (err) {
      console.error("Gagal mengambil log:", err);
      setLogs([]);
    }
  };

  useEffect(() => {
    getLogActivity();
  }, []);

  return (
    <div
      id={panelId}
      role="tabpanel"
      aria-labelledby={tabId}
      className="mp-panel-scroll"
    >
      {logs.length > 0 ? (
        <>
          <div className="mp-log-head" aria-hidden="true">
            <span>Pelaku</span>
            <span>Aksi</span>
            <span>Detail</span>
            <span className="mp-ta-right">Waktu</span>
          </div>

          <ul className="mp-log-list">
            {logs.map((log) => {
              const pelakuText = formatLogValue(log.pelaku);
              const aksiText = formatLogValue(log.aksi);
              const detailText = formatLogValue(log.detail);
              const waktuText = formatLogValue(log.waktu);

              return (
                <li key={log.id} className="mp-log-item">
                  <span
                    className={`mp-pill mp-pill--actor ${
                      log.pelaku === "agen" ? "mp-pill--primary" : "mp-pill--neutral"
                    }`}
                  >
                    {pelakuText}
                  </span>
                  <span className="mp-log-item__action" title={aksiText}>
                    {aksiText}
                  </span>
                  <span
                    className="mp-log-item__detail"
                    title={detailText === "-" ? "" : detailText}
                  >
                    {detailText}
                  </span>
                  <span className="mp-log-item__time" title={waktuText}>
                    {waktuText}
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <PanelEmpty
          text={
            isFiltered
              ? "Tidak ada log aktivitas yang cocok dengan pencarian."
              : "Belum ada aktivitas tercatat."
          }
        />
      )}
    </div>
  );
}

export default function OperationalPanelCard({
  catalog = [],
  history = [],
  trendSeries = [],
  logs = [],
  searchQuery = "",
}) {
  const [activeTab, setActiveTab] = useState("catalog");
  const tabRefs = useRef([]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isFiltered = normalizedQuery.length > 0;

  const filteredCatalog = useMemo(
    () =>
      catalog.filter((row) =>
        matchesQuery([row.nama, row.satuan, row.pemasok], normalizedQuery),
      ),
    [catalog, normalizedQuery],
  );

  const filteredHistory = useMemo(
    () =>
      history.filter((po) => {
        const statusLabel = PO_STATUS_META[po.status]?.label || po.status;
        return matchesQuery(
          [po.nomor, po.pemasok, po.metodeBayar, po.tanggal, statusLabel],
          normalizedQuery,
        );
      }),
    [history, normalizedQuery],
  );

  const filteredLogs = useMemo(
    () =>
      logs.filter((log) => {
        const actorLabel = LOG_ACTOR_META[log.pelaku]?.label || log.pelaku;
        return matchesQuery(
          [log.aksi, log.detail, log.waktu, actorLabel],
          normalizedQuery,
        );
      }),
    [logs, normalizedQuery],
  );

  const trendData = useMemo(() => buildTrendData(trendSeries), [trendSeries]);

  const formatMetaCount = (filteredLen, totalLen, unit) =>
    isFiltered && filteredLen !== totalLen
      ? `${filteredLen} dari ${totalLen} ${unit}`
      : `${filteredLen} ${unit}`;

  const metaByTab = {
    catalog: formatMetaCount(filteredCatalog.length, catalog.length, "bahan baku"),
    history: formatMetaCount(filteredHistory.length, history.length, "terbaru"),
    trend: `Rata-rata ${formatRupiah(trendData.avg)}/mgg`,
    logs: formatMetaCount(filteredLogs.length, logs.length, "aktivitas"),
  };

  const handleTabKeyDown = (event, currentIdx) => {
    const lastIdx = PANEL_TABS.length - 1;
    let nextIdx = null;

    if (event.key === "ArrowRight") nextIdx = (currentIdx + 1) % PANEL_TABS.length;
    else if (event.key === "ArrowLeft")
      nextIdx = (currentIdx - 1 + PANEL_TABS.length) % PANEL_TABS.length;
    else if (event.key === "Home") nextIdx = 0;
    else if (event.key === "End") nextIdx = lastIdx;

    if (nextIdx !== null) {
      event.preventDefault();
      setActiveTab(PANEL_TABS[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const getTabId = (id) => `mp-panel-tab-${id}`;
  const getPanelId = (id) => `mp-panel-view-${id}`;

  return (
    <section
      className="mp-card mp-panel-card"
      aria-label="Ringkasan Katalog, Riwayat, Tren, dan Log"
    >
      <div className="mp-card__head mp-panel-head">
        <div
          className="mp-tabs"
          role="tablist"
          aria-label="Panel informasi operasional"
        >
          {PANEL_TABS.map((tab, idx) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={getTabId(tab.id)}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={getPanelId(tab.id)}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(event) => handleTabKeyDown(event, idx)}
                className={`mp-tab ${isActive ? "mp-tab--active" : ""}`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <span className="mp-panel-meta">{metaByTab[activeTab]}</span>
      </div>

      {activeTab === "catalog" && (
        <CatalogTab
          rows={filteredCatalog}
          isFiltered={isFiltered}
          panelId={getPanelId("catalog")}
          tabId={getTabId("catalog")}
        />
      )}
      {activeTab === "history" && (
        <HistoryTab
          rows={filteredHistory}
          isFiltered={isFiltered}
          panelId={getPanelId("history")}
          tabId={getTabId("history")}
        />
      )}
      {activeTab === "trend" && (
        <TrendTab
          trendData={trendData}
          panelId={getPanelId("trend")}
          tabId={getTabId("trend")}
        />
      )}
      {activeTab === "logs" && (
        <LogsTab
          logs={filteredLogs}
          isFiltered={isFiltered}
          panelId={getPanelId("logs")}
          tabId={getTabId("logs")}
        />
      )}
    </section>
  );
}
