import { useState } from "react";
import { formatRupiah, toFiniteNumber } from "../data/formatters";

const isValidPositiveQty = (raw) => {
  const num = toFiniteNumber(raw);
  return num !== null && num > 0;
};

export default function PoApprovalCard({
  queue = [],
  feedback = null,
  onClearFeedback,
  onUpdateItems,
  onDecide,
  onResetDemo,
}) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [editingId, setEditingId] = useState(null);
  const [editQtyMap, setEditQtyMap] = useState({});
  const [decisionNote, setDecisionNote] = useState("");

  const safeIdx =
    queue.length > 0 ? Math.min(selectedIdx, queue.length - 1) : 0;
  const activePo = queue[safeIdx] || null;
  const isEditing = Boolean(activePo && editingId === activePo.id);

  const getItemQty = (item) => {
    if (!isEditing) return item.qty;
    const raw = editQtyMap[item.id] ?? item.qty;
    return isValidPositiveQty(raw) ? Number(raw) : 0;
  };

  const hasInvalidQty =
    isEditing &&
    activePo.items.some((item) =>
      !isValidPositiveQty(editQtyMap[item.id] ?? item.qty),
    );

  const totalAmount = activePo
    ? activePo.items.reduce(
        (sum, item) => sum + getItemQty(item) * item.harga,
        0,
      )
    : 0;

  const clearEditState = () => {
    setEditingId(null);
    setEditQtyMap({});
  };

  const handleMove = (step) => {
    if (queue.length <= 1) return;
    clearEditState();
    setDecisionNote("");
    onClearFeedback?.();
    setSelectedIdx((prev) => (prev + step + queue.length) % queue.length);
  };

  const handleStartEdit = () => {
    if (!activePo) return;
    const initialMap = {};
    activePo.items.forEach((item) => {
      initialMap[item.id] = String(item.qty);
    });
    setEditQtyMap(initialMap);
    setEditingId(activePo.id);
    onClearFeedback?.();
  };

  const handleSaveEdit = () => {
    if (!activePo || hasInvalidQty) return;
    const updatedItems = activePo.items.map((item) => ({
      ...item,
      qty: Number(editQtyMap[item.id]),
    }));
    onUpdateItems?.(activePo.id, updatedItems);
    clearEditState();
  };

  const handleDecide = (status) => {
    if (!activePo) return;
    const nextMaxIdx = Math.max(0, queue.length - 2);
    onDecide?.(activePo.id, status, decisionNote);
    clearEditState();
    setDecisionNote("");
    setSelectedIdx((prev) => Math.min(prev, nextMaxIdx));
  };

  const handleReset = () => {
    setSelectedIdx(0);
    clearEditState();
    setDecisionNote("");
    onResetDemo?.();
  };

  return (
    <section className="mp-card mp-po-card" aria-label="Persetujuan PO">
      <div className="mp-card__head">
        <div className="mp-title-wrap">
          <h2 className="mp-card__title">Persetujuan PO</h2>
          <span className="mp-po-count-pill">{queue.length} menunggu</span>
        </div>

        {queue.length > 1 && (
          <div className="mp-po-pager">
            <button
              type="button"
              className="mp-po-pager__btn"
              onClick={() => handleMove(-1)}
              aria-label="PO sebelumnya"
            >
              ‹
            </button>
            <span className="mp-po-pager__idx">
              {safeIdx + 1}/{queue.length}
            </span>
            <button
              type="button"
              className="mp-po-pager__btn"
              onClick={() => handleMove(1)}
              aria-label="PO berikutnya"
            >
              ›
            </button>
          </div>
        )}
      </div>

      {activePo ? (
        <>
          <div className="mp-po-meta">
            <div className="mp-po-meta__left">
              <span className="mp-po-number">{activePo.nomor}</span>
              <span className="mp-po-supplier">{activePo.pemasok}</span>
            </div>
            <div className="mp-po-meta__right">
              <span className="mp-po-method">{activePo.metodeBayar}</span>
              <span className="mp-po-total">{formatRupiah(totalAmount)}</span>
            </div>
          </div>

          {feedback && (
            <div
              className={`mp-po-feedback mp-po-feedback--${feedback.type}`}
              role="status"
            >
              <span className="mp-po-feedback__text" title={feedback.text}>
                {feedback.text}
              </span>
              {onClearFeedback && (
                <button
                  type="button"
                  className="mp-po-feedback__close"
                  onClick={onClearFeedback}
                  aria-label="Tutup pemberitahuan"
                >
                  ×
                </button>
              )}
            </div>
          )}

          <p className="mp-po-reason" title={activePo.alasan}>
            {activePo.alasan}
          </p>

          <ul className="mp-po-items">
            {activePo.items.map((item) => {
              const rawQty = editQtyMap[item.id] ?? item.qty;
              const qtyInvalid = isEditing && !isValidPositiveQty(rawQty);

              return (
                <li key={item.id} className="mp-po-item">
                  <div className="mp-po-item__info">
                    <span className="mp-po-item__name">{item.nama}</span>
                    {!isEditing && (
                      <span className="mp-po-item__sub">
                        {item.qty} {item.satuan} × {formatRupiah(item.harga)}
                      </span>
                    )}
                  </div>

                  <div className="mp-po-item__right">
                    {isEditing && (
                      <label className="mp-po-qty-edit">
                        <input
                          type="number"
                          min="0.1"
                          step="any"
                          className={`mp-po-qty-input ${
                            qtyInvalid ? "mp-po-qty-input--invalid" : ""
                          }`}
                          value={rawQty}
                          onChange={(e) =>
                            setEditQtyMap((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          aria-label={`Kuantitas ${item.nama}`}
                          aria-invalid={qtyInvalid}
                        />
                        <span>{item.satuan}</span>
                      </label>
                    )}
                    <span className="mp-po-item__subtotal">
                      {formatRupiah(getItemQty(item) * item.harga)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>

          <input
            type="text"
            className="mp-po-note"
            placeholder="Catatan keputusan (opsional)..."
            aria-label="Catatan keputusan PO"
            value={decisionNote}
            onChange={(e) => setDecisionNote(e.target.value)}
          />

          <div className="mp-po-actions">
            {isEditing ? (
              <>
                <button
                  type="button"
                  className="mp-btn mp-btn--primary mp-po-btn"
                  onClick={handleSaveEdit}
                  disabled={hasInvalidQty}
                >
                  Simpan
                </button>
                <button
                  type="button"
                  className="mp-btn mp-po-btn mp-po-btn--neutral"
                  onClick={clearEditState}
                >
                  Batal
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="mp-btn mp-btn--primary mp-po-btn"
                  onClick={() => handleDecide("approved")}
                >
                  Setujui
                </button>
                <button
                  type="button"
                  className="mp-btn mp-po-btn mp-po-btn--neutral"
                  onClick={handleStartEdit}
                >
                  Ubah
                </button>
                <button
                  type="button"
                  className="mp-btn mp-po-btn mp-po-btn--danger"
                  onClick={() => handleDecide("rejected")}
                >
                  Tolak
                </button>
              </>
            )}
          </div>
        </>
      ) : (
        <div className="mp-po-empty">
          <p className="mp-po-empty__title">Semua PO sudah diputus</p>
          {feedback && <p className="mp-po-empty__sub">{feedback.text}</p>}
          {onResetDemo && (
            <button
              type="button"
              className="mp-btn mp-po-btn--neutral"
              onClick={handleReset}
            >
              Reset Demo PO
            </button>
          )}
        </div>
      )}
    </section>
  );
}
