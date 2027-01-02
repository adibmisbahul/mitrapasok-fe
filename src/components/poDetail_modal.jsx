// src/pages/poApproval/poDetail_modal.jsx
import React, { useEffect, useState } from "react";
import Icon from "../layouts/icon";
import {
  STATUS_PO_META,
  formatRupiah,
  formatTanggal,
  hitungTotalPo,
} from "../data/poApproval_data";
import { APPROVAL_STATUS, PO_STATUS } from "../pages/usePoApproval";

const PO_STEPS = [
  { key: "draf", label: "Draf Agen" },
  { key: "disetujui", label: "Disetujui" },
  { key: "dikirim", label: "Dikirim" },
  { key: "diterima", label: "Diterima" },
];

const STEP_INDEX_MAP = {
  [PO_STATUS.PENDING]: 0,
  [PO_STATUS.APPROVED]: 1,
  [PO_STATUS.SENT]: 2,
  [PO_STATUS.RECEIVED]: 3,
};

function getStepState(poStatus, stepIdx) {
  if (poStatus === PO_STATUS.REJECTED) {
    if (stepIdx === 0) return "done";
    return stepIdx === 1 ? "error" : "idle";
  }

  if (poStatus === PO_STATUS.SEND_FAILED) {
    if (stepIdx <= 1) return "done";
    return stepIdx === 2 ? "error" : "idle";
  }

  const currentIdx = STEP_INDEX_MAP[poStatus] ?? 0;
  if (stepIdx < currentIdx) return "done";
  if (stepIdx === currentIdx) {
    return poStatus === PO_STATUS.RECEIVED ? "done" : "current";
  }
  return "idle";
}

function PoStatusNotices({ po, approval, errorMsg }) {
  return (
    <>
      {po.status === PO_STATUS.SEND_FAILED && (
        <div className="poa-notice is-danger">
          <b>Pengiriman Gagal:</b> Webhook pemasok tidak merespons. Silakan
          tekan <b>Kirim Ulang PO</b> di bawah.
        </div>
      )}

      {po.status === PO_STATUS.RECEIVED && (
        <div className="poa-notice is-success">
          <b>Barang Diterima</b> oleh <b>{po.diterima_oleh || "-"}</b> pada{" "}
          {formatTanggal(po.diterima_pada)}. Stok telah diperbarui dan draf
          jurnal masuk ke menu <b>Akun &amp; Jurnal</b>.
        </div>
      )}

      {approval?.status === APPROVAL_STATUS.APPROVED &&
        po.status !== PO_STATUS.RECEIVED && (
          <div className="poa-notice is-info">
            <b>Disetujui</b> oleh <b>{approval.diputus_oleh_nama || "-"}</b>{" "}
            pada {formatTanggal(approval.diputus_pada)}.
            {approval.catatan ? ` Catatan: "${approval.catatan}"` : ""}
          </div>
        )}

      {approval?.status === APPROVAL_STATUS.REJECTED && (
        <div className="poa-notice is-danger">
          <b>Ditolak</b> oleh <b>{approval.diputus_oleh_nama || "-"}</b> pada{" "}
          {formatTanggal(approval.diputus_pada)}.
          {approval.catatan ? ` Alasan: "${approval.catatan}"` : ""}
        </div>
      )}

      {errorMsg && <div className="poa-notice is-danger">{errorMsg}</div>}
    </>
  );
}

export default function PoDetailModal({
  po,
  approval,
  userName,
  onClose,
  onSaveDraft,
  onApprove,
  onOpenReject,
  onSendPo,
  onReceivePo,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [metodeBayar, setMetodeBayar] = useState("tunai");
  const [draftItems, setDraftItems] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!po) return;
    setIsEditing(false);
    setMetodeBayar(po.metode_bayar);
    setDraftItems(po.items.map((item) => ({ ...item })));
    setErrorMsg("");
  }, [po]);

  useEffect(() => {
    if (!po) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [po, onClose]);

  if (!po) return null;

  const isPending = po.status === PO_STATUS.PENDING;
  const statusMeta = STATUS_PO_META[po.status] || {
    label: po.status,
    tone: "neutral",
  };
  const displayedItems = isEditing ? draftItems : po.items;
  const total = hitungTotalPo(displayedItems);
  const shortTaskId =
    po.task_id && po.task_id.length > 14
      ? `${po.task_id.slice(0, 8)}...`
      : po.task_id || "-";

  const handleQtyChange = (itemId, rawVal) => {
    const qtyNum = Number(rawVal);
    setDraftItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, qty: Number.isNaN(qtyNum) ? 0 : qtyNum }
          : item,
      ),
    );
  };

  const handleStartEdit = () => {
    setErrorMsg("");
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setMetodeBayar(po.metode_bayar);
    setDraftItems(po.items.map((item) => ({ ...item })));
    setErrorMsg("");
  };

  const handleSubmitEdit = (e) => {
    e.preventDefault();
    const invalidItem = draftItems.find((item) => Number(item.qty) <= 0);
    if (invalidItem) {
      setErrorMsg(`Qty ${invalidItem.nama_produk} harus lebih dari 0.`);
      return;
    }

    const saved = onSaveDraft(po.id, {
      metodeBayar,
      items: draftItems.map((item) => ({
        productId: item.product_id,
        qty: Number(item.qty),
      })),
    });

    if (saved) {
      setIsEditing(false);
      setErrorMsg("");
    }
  };

  return (
    <div
      className="poa-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="poa-detail-title"
      onClick={onClose}
    >
      <div
        className="poa-modal poa-modal-detail"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="poa-detail-head">
          <div className="poa-detail-head-left">
            <span className="poa-detail-icon" aria-hidden="true">
              <Icon name="scroll" size={18} />
            </span>
            <div className="poa-detail-heading-wrap">
              <div className="poa-detail-title-row">
                <h2 id="poa-detail-title" className="poa-detail-title">
                  Detail PO {po.nomor}
                </h2>
                <span className={`poa-badge is-${statusMeta.tone}`}>
                  {statusMeta.label}
                </span>
              </div>
              <p className="poa-subtext">
                Dibuat {formatTanggal(po.dibuat_pada)} • ID Tugas:{" "}
                <span title={po.task_id || "-"}>{shortTaskId}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            className="poa-close-btn poa-close-btn-border"
            onClick={onClose}
            aria-label="Tutup pop-up detail PO"
          >
            ×
          </button>
        </div>

        <div className="poa-stepper-bar" aria-label="Tahapan Purchase Order">
          {PO_STEPS.map((step, idx) => {
            const state = getStepState(po.status, idx);
            return (
              <div key={step.key} className={`poa-step-item is-${state}`}>
                <div className="poa-step-node">
                  <span className="poa-step-circle">
                    {state === "done" ? "✓" : state === "error" ? "!" : idx + 1}
                  </span>
                  {idx < PO_STEPS.length - 1 && (
                    <span className="poa-step-line" aria-hidden="true" />
                  )}
                </div>
                <span className="poa-step-name">{step.label}</span>
              </div>
            );
          })}
        </div>

        <form
          id="poa-detail-edit-form"
          onSubmit={handleSubmitEdit}
          className="poa-detail-body"
        >
          <div className="poa-detail-info-grid">
            <div className="poa-info-card">
              <div className="poa-info-card-head">
                <Icon name="store" size={13} />
                <span>Pemasok</span>
              </div>
              <div className="poa-info-card-val">{po.supplier_nama}</div>
              <div className="poa-subtext">Kontak: {po.supplier_kontak}</div>
            </div>

            <div className="poa-info-card">
              <div className="poa-info-card-head">
                <Icon name="cart" size={13} />
                <span>Metode Pembayaran</span>
              </div>
              {isEditing ? (
                <select
                  className="poa-select poa-select-compact poa-full-width"
                  value={metodeBayar}
                  onChange={(e) => setMetodeBayar(e.target.value)}
                >
                  <option value="tunai">Tunai</option>
                  <option value="kredit">Kredit</option>
                </select>
              ) : (
                <div className="poa-info-card-val poa-capitalize">
                  {po.metode_bayar}
                </div>
              )}
              <div className="poa-subtext">
                {metodeBayar === "kredit"
                  ? "Mencatat utang usaha saat diterima"
                  : "Pembayaran kas langsung"}
              </div>
            </div>

            <div className="poa-info-card is-highlight">
              <div className="poa-info-card-head">
                <Icon name="package" size={13} />
                <span>Total Nilai PO</span>
              </div>
              <div className="poa-info-card-total poa-num">
                {formatRupiah(total)}
              </div>
              <div className="poa-subtext">
                {displayedItems.length} jenis barang
              </div>
            </div>
          </div>

          <div className="poa-ai-box">
            <div className="poa-ai-box-head">
              <span className="poa-ai-badge">
                <Icon name="sparkles" size={12} />
                <span>Pertimbangan Agen AI</span>
              </span>
              {isPending && !isEditing && (
                <button
                  type="button"
                  className="poa-btn poa-btn-secondary poa-btn-sm"
                  onClick={handleStartEdit}
                >
                  Ubah Draf
                </button>
              )}
            </div>
            <p className="poa-ai-text">{po.alasan}</p>
          </div>

          <PoStatusNotices po={po} approval={approval} errorMsg={errorMsg} />

          <div className="poa-detail-items-wrap">
            <div className="poa-detail-section-head">
              <span className="poa-field-label">Rincian Item Pesanan</span>
              {isEditing && (
                <span className="poa-edit-hint">
                  Mode ubah draf aktif — sesuaikan jumlah atau metode bayar
                </span>
              )}
            </div>

            <div className="poa-detail-table-box">
              <table className="poa-detail-table">
                <thead>
                  <tr>
                    <th>Produk</th>
                    <th className="poa-ta-right">Harga Satuan</th>
                    <th className="poa-ta-center">Jumlah</th>
                    <th className="poa-ta-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedItems.map((item) => {
                    const subtotal =
                      Number(item.qty || 0) * Number(item.harga || 0);
                    return (
                      <tr key={item.id}>
                        <td data-label="Produk">
                          <div className="poa-cell-content">
                            <div className="poa-cell-strong">
                              {item.nama_produk}
                            </div>
                            <div className="poa-subtext">
                              Satuan: {item.satuan}
                            </div>
                          </div>
                        </td>
                        <td
                          data-label="Harga Satuan"
                          className="poa-ta-right poa-num"
                        >
                          {formatRupiah(item.harga)}
                        </td>
                        <td data-label="Jumlah" className="poa-ta-center">
                          {isEditing ? (
                            <div className="poa-qty-edit-wrap">
                              <input
                                type="number"
                                min="1"
                                step="1"
                                className="poa-input poa-qty-input"
                                value={item.qty}
                                onChange={(e) =>
                                  handleQtyChange(item.id, e.target.value)
                                }
                              />
                              <span className="poa-subtext">{item.satuan}</span>
                            </div>
                          ) : (
                            <span className="poa-qty-pill">
                              {item.qty} {item.satuan}
                            </span>
                          )}
                        </td>
                        <td
                          data-label="Subtotal"
                          className="poa-ta-right poa-cell-strong poa-num"
                        >
                          {formatRupiah(subtotal)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={3} className="poa-ta-right poa-tfoot-label">
                      Total Nilai PO
                    </td>
                    <td className="poa-ta-right poa-tfoot-total poa-num">
                      {formatRupiah(total)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </form>

        <div className="poa-detail-foot">
          <div className="poa-detail-foot-left">
            <span className="poa-actor-pill">
              <Icon name="user" size={12} />
              <span>{userName}</span>
            </span>
          </div>

          <div className="poa-detail-foot-actions">
            {isEditing ? (
              <>
                <button
                  type="button"
                  className="poa-btn poa-btn-ghost"
                  onClick={handleCancelEdit}
                >
                  Batal Ubah
                </button>
                <button
                  type="submit"
                  form="poa-detail-edit-form"
                  className="poa-btn poa-btn-primary"
                >
                  Simpan Perubahan Draf
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="poa-btn poa-btn-ghost"
                  onClick={onClose}
                >
                  Tutup
                </button>

                {isPending && approval && (
                  <>
                    <button
                      type="button"
                      className="poa-btn poa-btn-danger-outline"
                      onClick={() => onOpenReject(approval, po)}
                    >
                      Tolak PO
                    </button>
                    <button
                      type="button"
                      className="poa-btn poa-btn-primary"
                      onClick={() => onApprove(approval.id)}
                    >
                      Setujui &amp; Kirim
                    </button>
                  </>
                )}

                {po.status === PO_STATUS.APPROVED && (
                  <button
                    type="button"
                    className="poa-btn poa-btn-primary"
                    onClick={() => onSendPo(po.id)}
                  >
                    Kirim PO ke Pemasok
                  </button>
                )}

                {po.status === PO_STATUS.SEND_FAILED && (
                  <button
                    type="button"
                    className="poa-btn poa-btn-warning"
                    onClick={() => onSendPo(po.id)}
                  >
                    Kirim Ulang PO
                  </button>
                )}

                {po.status === PO_STATUS.SENT && (
                  <button
                    type="button"
                    className="poa-btn poa-btn-success"
                    onClick={() => onReceivePo(po.id)}
                  >
                    Tandai Barang Diterima
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
