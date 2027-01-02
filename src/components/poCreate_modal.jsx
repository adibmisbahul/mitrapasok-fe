// src/components/poCreate_modal.jsx
import React, { useEffect, useMemo, useState } from "react";
import { formatRupiah } from "../data/poApproval_data";

const SATUAN_OPTIONS = [
  "kg",
  "gram",
  "liter",
  "pcs",
  "dus",
  "sak",
  "pak",
  "botol",
  "kaleng",
];

function createEmptyItem(id) {
  return {
    id,
    nama_produk: "",
    qty: "1",
    satuan: "kg",
    harga_satuan: "",
  };
}

export default function PoCreateModal({ isOpen, onClose, onSubmit }) {
  const [supplierNama, setSupplierNama] = useState("");
  const [supplierKontak, setSupplierKontak] = useState("");
  const [metodeBayar, setMetodeBayar] = useState("kredit");
  const [catatan, setCatatan] = useState("");
  const [items, setItems] = useState(() => [createEmptyItem(1)]);
  const [nextRowId, setNextRowId] = useState(2);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setSupplierNama("");
    setSupplierKontak("");
    setMetodeBayar("kredit");
    setCatatan("");
    setItems([createEmptyItem(1)]);
    setNextRowId(2);
    setError("");
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const estimasiTotal = useMemo(() => {
    return items.reduce((sum, item) => {
      const qty = Number(item.qty) || 0;
      const harga = Number(item.harga_satuan) || 0;
      return sum + qty * harga;
    }, 0);
  }, [items]);

  if (!isOpen) return null;

  const handleChangeItem = (id, field, value) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    );
    if (error) setError("");
  };

  const handleAddItem = () => {
    setItems((prev) => [...prev, createEmptyItem(nextRowId)]);
    setNextRowId((prev) => prev + 1);
  };

  const handleRemoveItem = (id) => {
    setItems((prev) =>
      prev.length <= 1 ? prev : prev.filter((item) => item.id !== id),
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!supplierNama.trim()) {
      setError("Nama pemasok wajib diisi.");
      return;
    }
    if (!supplierKontak.trim()) {
      setError("Kontak pemasok wajib diisi.");
      return;
    }

    const cleanedItems = [];
    for (let i = 0; i < items.length; i += 1) {
      const row = items[i];
      const nama = row.nama_produk.trim();
      const qty = Number(row.qty);
      const harga = Number(row.harga_satuan);

      if (!nama) {
        setError(`Nama barang pada baris item ke-${i + 1} wajib diisi.`);
        return;
      }
      if (!Number.isFinite(qty) || qty <= 0) {
        setError(`Jumlah (qty) pada "${nama}" harus lebih dari 0.`);
        return;
      }
      if (!Number.isFinite(harga) || harga <= 0) {
        setError(`Harga satuan pada "${nama}" harus lebih dari 0.`);
        return;
      }

      cleanedItems.push({
        nama_produk: nama,
        qty,
        satuan: row.satuan.trim() || "pcs",
        harga_satuan: harga,
      });
    }

    onSubmit({
      supplier_nama: supplierNama.trim(),
      supplier_kontak: supplierKontak.trim(),
      metode_bayar: metodeBayar,
      catatan: catatan.trim(),
      items: cleanedItems,
    });
    onClose();
  };

  return (
    <div
      className="poa-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="poa-modal poa-modal-create"
        role="dialog"
        aria-modal="true"
        aria-labelledby="poa-create-title"
      >
        <div className="poa-modal-head">
          <div>
            <h2 id="poa-create-title" className="poa-modal-title">
              Buat Purchase Order Manual
            </h2>
            <p className="poa-subtext">
              PO baru akan masuk ke daftar dengan status Menunggu Persetujuan.
            </p>
          </div>
          <button
            type="button"
            className="poa-close-btn poa-close-btn-border"
            aria-label="Tutup form buat PO"
            onClick={onClose}
          >
            &times;
          </button>
        </div>

        <form className="poa-create-form" onSubmit={handleSubmit} noValidate>
          <div className="poa-modal-body">
            {error && <div className="poa-notice is-danger">{error}</div>}

            <div className="poa-create-grid">
              <div className="poa-form-group">
                <label htmlFor="po-supplier-nama" className="poa-field-label">
                  Nama Pemasok *
                </label>
                <input
                  id="po-supplier-nama"
                  type="text"
                  className="poa-input poa-input-md"
                  placeholder="Contoh: PT Sumber Pangan"
                  value={supplierNama}
                  onChange={(e) => {
                    setSupplierNama(e.target.value);
                    if (error) setError("");
                  }}
                  autoFocus
                />
              </div>

              <div className="poa-form-group">
                <label htmlFor="po-supplier-kontak" className="poa-field-label">
                  Kontak Pemasok *
                </label>
                <input
                  id="po-supplier-kontak"
                  type="text"
                  className="poa-input poa-input-md"
                  placeholder="Contoh: 0812-3456-7890"
                  value={supplierKontak}
                  onChange={(e) => {
                    setSupplierKontak(e.target.value);
                    if (error) setError("");
                  }}
                />
              </div>

              <div className="poa-form-group">
                <label htmlFor="po-metode-bayar" className="poa-field-label">
                  Metode Bayar
                </label>
                <select
                  id="po-metode-bayar"
                  className="poa-select poa-input-md"
                  value={metodeBayar}
                  onChange={(e) => setMetodeBayar(e.target.value)}
                >
                  <option value="kredit">Kredit</option>
                  <option value="tunai">Tunai</option>
                </select>
              </div>
            </div>

            <div className="poa-detail-items-wrap">
              <div className="poa-detail-section-head">
                <span className="poa-field-label">Daftar Item Barang *</span>
                <button
                  type="button"
                  className="poa-btn poa-btn-secondary poa-btn-sm"
                  onClick={handleAddItem}
                >
                  + Tambah Barang
                </button>
              </div>

              <div className="poa-create-items-list">
                {items.map((item, idx) => {
                  const subtotal =
                    (Number(item.qty) || 0) * (Number(item.harga_satuan) || 0);

                  return (
                    <div key={item.id} className="poa-create-item-card">
                      <div className="poa-create-item-row">
                        <div className="poa-form-group poa-item-col-name">
                          <label
                            htmlFor={`po-item-nama-${item.id}`}
                            className="poa-mini-label"
                          >
                            Barang #{idx + 1}
                          </label>
                          <input
                            id={`po-item-nama-${item.id}`}
                            type="text"
                            className="poa-input poa-input-md"
                            placeholder="Contoh: Tepung Terigu Protein Tinggi"
                            value={item.nama_produk}
                            onChange={(e) =>
                              handleChangeItem(
                                item.id,
                                "nama_produk",
                                e.target.value,
                              )
                            }
                          />
                        </div>

                        <div className="poa-form-group">
                          <label
                            htmlFor={`po-item-qty-${item.id}`}
                            className="poa-mini-label"
                          >
                            Qty
                          </label>
                          <input
                            id={`po-item-qty-${item.id}`}
                            type="number"
                            min="1"
                            step="any"
                            className="poa-input poa-input-md poa-num"
                            value={item.qty}
                            onChange={(e) =>
                              handleChangeItem(item.id, "qty", e.target.value)
                            }
                          />
                        </div>

                        <div className="poa-form-group">
                          <label
                            htmlFor={`po-item-satuan-${item.id}`}
                            className="poa-mini-label"
                          >
                            Satuan
                          </label>
                          <input
                            id={`po-item-satuan-${item.id}`}
                            type="text"
                            list="poa-satuan-list"
                            className="poa-input poa-input-md"
                            placeholder="kg / pcs"
                            value={item.satuan}
                            onChange={(e) =>
                              handleChangeItem(
                                item.id,
                                "satuan",
                                e.target.value,
                              )
                            }
                          />
                        </div>

                        <div className="poa-form-group">
                          <label
                            htmlFor={`po-item-harga-${item.id}`}
                            className="poa-mini-label"
                          >
                            Harga Satuan (Rp)
                          </label>
                          <input
                            id={`po-item-harga-${item.id}`}
                            type="number"
                            min="0"
                            step="any"
                            className="poa-input poa-input-md poa-num"
                            placeholder="0"
                            value={item.harga_satuan}
                            onChange={(e) =>
                              handleChangeItem(
                                item.id,
                                "harga_satuan",
                                e.target.value,
                              )
                            }
                          />
                        </div>

                        <div className="poa-create-item-end">
                          <button
                            type="button"
                            className="poa-item-remove-btn"
                            title="Hapus baris"
                            aria-label={`Hapus baris item ke-${idx + 1}`}
                            disabled={items.length <= 1}
                            onClick={() => handleRemoveItem(item.id)}
                          >
                            &times;
                          </button>
                        </div>
                      </div>

                      <div className="poa-create-item-sub">
                        Subtotal:{" "}
                        <strong className="poa-num">
                          {formatRupiah(subtotal)}
                        </strong>
                      </div>
                    </div>
                  );
                })}
              </div>

              <datalist id="poa-satuan-list">
                {SATUAN_OPTIONS.map((unit) => (
                  <option key={unit} value={unit} />
                ))}
              </datalist>
            </div>

            <div className="poa-form-group">
              <label htmlFor="po-catatan" className="poa-field-label">
                Catatan / Alasan (Opsional)
              </label>
              <textarea
                id="po-catatan"
                className="poa-textarea"
                placeholder="Contoh: Restock mendadak karena stok menipis akhir pekan."
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
              />
            </div>
          </div>

          <div className="poa-modal-foot">
            <div className="poa-total-preview">
              <span className="poa-subtext">Total Estimasi PO</span>
              <strong className="poa-total-preview-val poa-num">
                {formatRupiah(estimasiTotal)}
              </strong>
            </div>

            <div className="poa-detail-foot-actions">
              <button
                type="button"
                className="poa-btn poa-btn-secondary"
                onClick={onClose}
              >
                Batal
              </button>
              <button type="submit" className="poa-btn poa-btn-primary">
                Simpan ke Daftar PO
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
