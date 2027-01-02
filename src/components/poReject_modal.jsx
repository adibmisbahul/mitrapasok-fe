// src/pages/poApproval/poReject_modal.jsx
import React, { useEffect, useState } from "react";
import {
  QUICK_REJECT_REASONS,
  formatRupiah,
  hitungTotalPo,
} from "../data/poApproval_data";

export default function PoRejectModal({ target, onClose, onConfirmReject }) {
  const [catatan, setCatatan] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    setCatatan("");
    setErrorMsg("");
  }, [target]);

  if (!target) return null;

  const { approval, po } = target;
  const total = hitungTotalPo(po.items);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = catatan.trim();
    if (!cleaned) {
      setErrorMsg(
        "Alasan penolakan wajib diisi agar tercatat di log aktivitas.",
      );
      return;
    }
    onConfirmReject(approval.id, cleaned);
  };

  return (
    <div className="poa-modal-backdrop" onClick={onClose}>
      <div
        className="poa-modal poa-modal-sm"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="poa-modal-head">
          <div>
            <h3 className="poa-modal-title">Tolak {po.nomor}</h3>
            <p className="poa-subtext">
              {po.supplier_nama} • {formatRupiah(total)}
            </p>
          </div>
          <button
            type="button"
            className="poa-close-btn"
            onClick={onClose}
            aria-label="Tutup"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="poa-modal-body">
          <p className="poa-panel-desc">
            Pilih alasan cepat atau tulis catatan penolakan. PO yang ditolak
            tidak akan dikirim ke pemasok dan dicatat di log aktivitas.
          </p>

          <div className="poa-quick-reasons">
            {QUICK_REJECT_REASONS.map((reason) => (
              <button
                key={reason}
                type="button"
                className="poa-chip-btn"
                onClick={() => {
                  setCatatan(reason);
                  setErrorMsg("");
                }}
              >
                {reason}
              </button>
            ))}
          </div>

          <div className="poa-form-group">
            <label htmlFor="poa-reject-note" className="poa-field-label">
              Catatan Penolakan (wajib)
            </label>
            <textarea
              id="poa-reject-note"
              rows={3}
              className="poa-textarea"
              placeholder="Contoh: Stok kotak masih cukup untuk 1 minggu ke depan..."
              value={catatan}
              onChange={(e) => {
                setCatatan(e.target.value);
                if (errorMsg) setErrorMsg("");
              }}
            />
          </div>

          {errorMsg && <div className="poa-notice is-danger">{errorMsg}</div>}

          <div className="poa-modal-foot">
            <button
              type="button"
              className="poa-btn poa-btn-ghost"
              onClick={onClose}
            >
              Batal
            </button>
            <button type="submit" className="poa-btn poa-btn-danger">
              Konfirmasi Tolak PO
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
