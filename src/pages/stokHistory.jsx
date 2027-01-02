import { useEffect, useState } from "react";
import axios from "axios";

function StokHistory({ version, searchQuery = "" }) {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    axios
      .get("http://localhost:3000/api/stock/movements", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setRows(res.data);
        setError("");
      })
      .catch((err) =>
        setError(err.response?.data?.message || "Gagal mengambil riwayat stok.")
      );
  }, [version]);

  const keyword = searchQuery.trim().toLowerCase();
  const filtered = rows.filter((row) => row.nama.toLowerCase().includes(keyword));

  return (
    <div className="stok-card stok-table-card">
      <div className="stok-toolbar">
        <h2>Riwayat Stok</h2>
      </div>
      {error && <p className="stok-info stok-info--error">{error}</p>}
      <div className="stok-scroll">
        <table className="stok-table">
          <thead>
            <tr>
              <th>Waktu</th>
              <th>Bahan Baku</th>
              <th>Jumlah</th>
              <th>Keterangan</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.id}>
                <td>
                  {new Date(row.waktu).toLocaleString("id-ID", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </td>
                <td>{row.nama}</td>
                <td className={row.qty > 0 ? "stok-in" : "stok-out"}>
                  {row.qty > 0 ? `+${row.qty}` : row.qty} {row.satuan}
                </td>
                <td>{row.keterangan}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4}>Belum ada riwayat.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default StokHistory;