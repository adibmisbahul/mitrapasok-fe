import { useState } from "react";
import axios from "axios";

const EMPTY = { productId: "", jenis: "masuk", jumlah: "", keterangan: "" };

function StokForm({ items, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const jumlah = Number(form.jumlah);
    try {
      await axios.post(
        "http://localhost:3000/api/stock/movements",
        {
          productId: form.productId,
          qty: form.jenis === "masuk" ? jumlah : -jumlah,
          keterangan: form.keterangan,
        },
        { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
      );
      setForm(EMPTY);
      setMessage({ ok: true, text: "Stok berhasil dicatat." });
      onSaved();
    } catch (err) {
      const data = err.response?.data;
      setMessage({ ok: false, text: data?.message || data?.error || "Gagal menyimpan." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="stok-card stok-form" onSubmit={submit}>
      <select name="productId" value={form.productId} onChange={change} required>
        <option value="">Pilih bahan</option>
        {items.map((item) => (
          <option key={item.id} value={item.id}>{item.nama}</option>
        ))}
      </select>
      <select name="jenis" value={form.jenis} onChange={change}>
        <option value="masuk">Stok masuk</option>
        <option value="keluar">Stok keluar</option>
      </select>
      <input name="jumlah" type="number" min="1" max="1000000" step="1"
        placeholder="Jumlah" value={form.jumlah} onChange={change} required />
      <input name="keterangan" maxLength={200} placeholder="Keterangan"
        value={form.keterangan} onChange={change} required />
      <button type="submit" disabled={saving}>
        {saving ? "Menyimpan..." : "Simpan"}
      </button>
      {message && (
        <p className={message.ok ? "stok-info" : "stok-info stok-info--error"}>
          {message.text}
        </p>
      )}
    </form>
  );
}

export default StokForm;