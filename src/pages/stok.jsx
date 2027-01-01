import { useEffect, useState } from "react";
import axios from "axios";
import "./stok.css";
import StokForm from "./stokForm";
import StokHistory from "./stokHistory";

const API = "http://localhost:3000/api";

function Stok({ searchQuery = "" }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [onlyLow, setOnlyLow] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("token");
    axios
      .get(`${API}/stock`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => setItems(res.data))
      .catch((err) =>
        setError(err.response?.data?.message || "Gagal mengambil data stok.")
      )
      .finally(() => setLoading(false));
  }, [version]);

  const lowCount = items.filter((item) => item.menipis).length;
  const keyword = searchQuery.trim().toLowerCase();
  const rows = items.filter(
    (item) =>
      item.nama.toLowerCase().includes(keyword) && (!onlyLow || item.menipis)
  );

  if (loading) return <p className="stok-info">Memuat data stok...</p>;
  if (error) return <p className="stok-info stok-info--error">{error}</p>;

  return (
    <section className="stok-page">
      <div className="stok-summary">
        <div className="stok-card">
          <span>Total bahan baku</span>
          <strong>{items.length}</strong>
        </div>
        <div className="stok-card">
          <span>Stok menipis</span>
          <strong className="stok-warn">{lowCount}</strong>
        </div>
      </div>
      
      <StokForm items={items} onSaved={() => setVersion((v) => v + 1)} />
      <div className="stok-card stok-table-card">
        <div className="stok-toolbar">
          <h2>Stok Bahan Baku</h2>
          <label>
            <input
              type="checkbox"
              checked={onlyLow}
              onChange={(e) => setOnlyLow(e.target.checked)}
            />
            Hanya yang menipis
          </label>
        </div>

        <div className="stok-scroll">
          <table className="stok-table">
            <thead>
              <tr>
                <th>Bahan Baku</th>
                <th>Satuan</th>
                <th>Stok</th>
                <th>Stok Minimum</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.id}>
                  <td>{item.nama}</td>
                  <td>{item.satuan}</td>
                  <td>{item.stok}</td>
                  <td>{item.stokMinimum}</td>
                  <td>
                    <span
                      className={`stok-badge ${item.menipis ? "stok-badge--low" : ""}`}
                    >
                      {item.menipis ? "Menipis" : "Aman"}
                    </span>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5}>Tidak ada bahan yang cocok.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <StokHistory version={version} searchQuery={searchQuery} />
    </section>
  );
}

export default Stok;