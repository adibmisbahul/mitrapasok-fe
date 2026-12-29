import { useState } from "react";
import { Navigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const FORM_KOSONG = { nama: "", email: "", password: "", konfirmasi: "" };
const FIELDS = [
  { name: "nama", label: "Nama", type: "text" },
  { name: "email", label: "Email", type: "email" },
  { name: "password", label: "Password", type: "password" },
  { name: "konfirmasi", label: "Konfirmasi password", type: "password" },
];

// Membaca role dari token login. Token tidak ada, rusak, atau kedaluwarsa = null
function ambilRole() {
  try {
    const bagian = localStorage.getItem("token").split(".")[1];
    const isi = JSON.parse(atob(bagian.replace(/-/g, "+").replace(/_/g, "/")));
    return isi.exp * 1000 > Date.now() ? isi.role : null;
  } catch {
    return null;
  }
}

export default function Register() {
  const [form, setForm] = useState(FORM_KOSONG);
  const [error, setError] = useState("");
  const [sukses, setSukses] = useState("");
  const [loading, setLoading] = useState(false);

  // Hanya pemilik yang boleh membuka halaman ini
  if (ambilRole() !== "pemilik") return <Navigate to="/" replace />;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
    setSukses("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSukses("");

    if (form.password !== form.konfirmasi) {
      setError("Konfirmasi password tidak sama");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          nama: form.nama.trim(),
          email: form.email.trim(),
          password: form.password,
          role: "staf",
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.message || "Pendaftaran gagal, coba lagi");
        return;
      }

      // data.token sengaja tidak disimpan, supaya pemilik tetap login
      setSukses(`Akun staf ${data.user.nama} berhasil dibuat`);
      setForm(FORM_KOSONG);
    } catch {
      setError("Tidak bisa terhubung ke server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-latar p-4 text-teks">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 rounded-xl border border-slate-200 bg-white p-6"
      >
        <h1 className="text-2xl font-semibold">Daftarkan Staf</h1>

        {error && (
          <p role="alert" className="rounded-lg bg-tolak/10 p-3 text-sm text-tolak">
            {error}
          </p>
        )}
        {sukses && (
          <p role="status" className="rounded-lg bg-sukses/10 p-3 text-sm text-sukses">
            {sukses}
          </p>
        )}

        {FIELDS.map((field) => (
          <label key={field.name} className="block text-sm font-medium">
            {field.label}
            <input
              name={field.name}
              type={field.type}
              value={form[field.name]}
              onChange={handleChange}
              autoComplete={field.type === "password" ? "new-password" : "off"}
              required
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/30"
            />
          </label>
        ))}

        <button
          type="submit"
          disabled={loading}
          className="w-full cursor-pointer rounded-lg bg-primary py-2 font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Memproses..." : "Daftarkan"}
        </button>
      </form>
    </main>
  );
}