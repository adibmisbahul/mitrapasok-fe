// src/components/poList_panel.jsx
import React from "react";
import {
  STATUS_PO_META,
  formatRupiah,
  formatTanggal,
  hitungTotalPo,
} from "../data/poApproval_data";
import { PO_STATUS } from "../pages/usePoApproval";

const STATUS_FILTER_OPTIONS = [
  { value: "semua", label: "Semua Status" },
  { value: PO_STATUS.PENDING, label: "Menunggu" },
  { value: PO_STATUS.APPROVED, label: "Siap Kirim" },
  { value: PO_STATUS.SENT, label: "Dikirim" },
  { value: PO_STATUS.SEND_FAILED, label: "Gagal Kirim" },
  { value: PO_STATUS.RECEIVED, label: "Diterima" },
  { value: PO_STATUS.REJECTED, label: "Ditolak" },
];

const METODE_FILTER_OPTIONS = [
  { value: "semua", label: "Semua Bayar" },
  { value: "tunai", label: "Tunai" },
  { value: "kredit", label: "Kredit" },
];

function PoTableRow({ po, onOpenDetail }) {
  const total = hitungTotalPo(po.items);
  const statusMeta = STATUS_PO_META[po.status] || {
    label: po.status,
    tone: "neutral",
  };
  const itemSummary = po.items
    .map((item) => `${item.nama_produk} (${item.qty} ${item.satuan})`)
    .join(", ");

  return (
    <tr className="poa-row">
      <td data-label="No. PO">
        <div className="poa-cell-content">
          <div className="poa-po-code">{po.nomor}</div>
          <div className="poa-subtext poa-subtext-nowrap">
            {formatTanggal(po.dibuat_pada)}
          </div>
        </div>
      </td>
      <td data-label="Pemasok">
        <div className="poa-cell-content">
          <div
            className="poa-cell-strong poa-cell-ellipsis"
            title={po.supplier_nama}
          >
            {po.supplier_nama}
          </div>
          <div className="poa-subtext poa-subtext-nowrap">
            {po.supplier_kontak}
          </div>
        </div>
      </td>
      <td data-label="Rincian Item">
        <div className="poa-cell-content">
          <div className="poa-item-ellipsis" title={itemSummary}>
            {itemSummary}
          </div>
          <div className="poa-subtext">{po.items.length} jenis item</div>
        </div>
      </td>
      <td data-label="Bayar" className="poa-ta-center">
        <span className="poa-method-tag">{po.metode_bayar}</span>
      </td>
      <td data-label="Total" className="poa-ta-right poa-cell-strong poa-num">
        {formatRupiah(total)}
      </td>
      <td data-label="Status" className="poa-ta-center">
        <span className={`poa-badge is-${statusMeta.tone}`}>
          {statusMeta.label}
        </span>
      </td>
      <td data-label="Aksi" className="poa-ta-right poa-td-action">
        <div className="poa-row-actions">
          <button
            type="button"
            className="poa-btn poa-btn-secondary poa-btn-sm"
            onClick={() => onOpenDetail(po.id)}
          >
            Lihat Detail
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function PoListPanel({
  activeTab,
  onChangeTab,
  pendingCount,
  totalPoCount,
  filteredPos,
  onOpenDetail,
  onOpenCreate,
  statusFilter,
  onChangeStatusFilter,
  metodeFilter,
  onChangeMetodeFilter,
  localSearch,
  onChangeLocalSearch,
}) {
  const isApprovalsTab = activeTab === "approvals";

  return (
    <section
      className="poa-card poa-list-panel"
      aria-label="Daftar Purchase Order"
    >
      <div className="poa-panel-head">
        <div className="poa-segmented" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={isApprovalsTab}
            className={`poa-seg-btn ${isApprovalsTab ? "is-active" : ""}`}
            onClick={() => onChangeTab("approvals")}
          >
            <span>Antrean Persetujuan</span>
            <span className="poa-count-pill is-warning">{pendingCount}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={!isApprovalsTab}
            className={`poa-seg-btn ${!isApprovalsTab ? "is-active" : ""}`}
            onClick={() => onChangeTab("po_list")}
          >
            <span>Semua PO</span>
            <span className="poa-count-pill">{totalPoCount}</span>
          </button>
        </div>

        <div className="poa-filters-inline">
          <input
            type="search"
            className="poa-input poa-search-mini"
            placeholder="Cari no. PO, pemasok, atau barang..."
            aria-label="Cari Purchase Order"
            value={localSearch}
            onChange={(e) => onChangeLocalSearch(e.target.value)}
          />

          <div className="poa-select-group">
            {!isApprovalsTab && (
              <select
                className="poa-select poa-select-compact"
                aria-label="Filter status PO"
                value={statusFilter}
                onChange={(e) => onChangeStatusFilter(e.target.value)}
              >
                {STATUS_FILTER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            )}

            <select
              className="poa-select poa-select-compact"
              aria-label="Filter metode pembayaran"
              value={metodeFilter}
              onChange={(e) => onChangeMetodeFilter(e.target.value)}
            >
              {METODE_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="poa-btn poa-btn-primary poa-btn-create"
            onClick={onOpenCreate}
          >
            + Buat PO Manual
          </button>
        </div>
      </div>

      <div className="poa-table-scroll">
        {filteredPos.length === 0 ? (
          <div className="poa-empty">
            <p className="poa-empty-title">Tidak ada PO yang sesuai filter.</p>
            <p className="poa-empty-sub">
              {isApprovalsTab
                ? 'Semua antrean PO sudah diputuskan. Buka tab "Semua PO" atau buat PO manual.'
                : "Coba ubah filter status, metode bayar, atau kata kunci pencarian."}
            </p>
          </div>
        ) : (
          <table className="poa-table">
            <colgroup>
              <col style={{ width: "16%" }} />
              <col style={{ width: "21%" }} />
              <col style={{ width: "20%" }} />
              <col style={{ width: "8%" }} />
              <col style={{ width: "12%" }} />
              <col style={{ width: "11%" }} />
              <col style={{ width: "12%" }} />
            </colgroup>
            <thead>
              <tr>
                <th>No. PO</th>
                <th>Pemasok</th>
                <th>Rincian Item</th>
                <th className="poa-ta-center">Bayar</th>
                <th className="poa-ta-right">Total</th>
                <th className="poa-ta-center">Status</th>
                <th className="poa-ta-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredPos.map((po) => (
                <PoTableRow key={po.id} po={po} onOpenDetail={onOpenDetail} />
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
