import { useState } from "react";
import { Navigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";
const FORM_KOSONG = { nama: "", email: "", password: "", konfirmasi: "" };
const TAMPIL_AWAL = { password: false, konfirmasi: false };
const FIELDS = [
  { name: "nama", label: "Nama lengkap", type: "text", placeholder: "Input nama lengkap" },
  { name: "email", label: "Email", type: "email", placeholder: "Input email" },
  { name: "password", label: "Password", type: "password", placeholder: "***********" },
  { name: "konfirmasi", label: "Konfirmasi password", type: "password", placeholder: "***********" },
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

function IkonMata({ terbuka }) {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 5C5 5 2 12 2 12s3 7 10 7 10-7 10-7-3-7-10-7Zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8Z"
      />
      <circle cx="12" cy="12" r="2" />
      {terbuka && (
        <>
          <line x1="4" y1="20" x2="20" y2="4" stroke="white" strokeWidth="4" strokeLinecap="round" />
          <line x1="4" y1="20" x2="20" y2="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export default function Register() {
  const [form, setForm] = useState(FORM_KOSONG);
  const [tampilPassword, setTampilPassword] = useState(TAMPIL_AWAL);
  const [error, setError] = useState("");
  const [sukses, setSukses] = useState("");
  const [loading, setLoading] = useState(false);

  // Hanya pemilik yang boleh membuka halaman ini
  if (ambilRole() !== "pemilik") return <Navigate to="/" replace />;

  const syaratPassword = [
    { terpenuhi: form.password.length >= 8, teks: "Minimal 8 karakter" },
    { terpenuhi: /[A-Z]/.test(form.password), teks: "Mengandung huruf kapital (A-Z)" },
    { terpenuhi: /[0-9]/.test(form.password), teks: "Mengandung angka (0-9)" },
  ];

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
    setSukses("");
  };

  const togglePassword = (name) => {
    setTampilPassword((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSukses("");

    if (syaratPassword.some((syarat) => !syarat.terpenuhi)) {
      setError("Password minimal 8 karakter dan harus mengandung huruf kapital serta angka");
      return;
    }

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
      setTampilPassword(TAMPIL_AWAL);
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

        {FIELDS.map((field) => {
          const isPassword = field.type === "password";
          const isTerlihat = tampilPassword[field.name];

          return (
            <div key={field.name}>
              <label htmlFor={field.name} className="block text-sm font-medium">
                {field.label}
              </label>
              <div className="relative mt-1">
                <input
                  id={field.name}
                  name={field.name}
                  type={isPassword && isTerlihat ? "text" : field.type}
                  value={form[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  autoComplete={isPassword ? "new-password" : "off"}
                  required
                  className={`w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal text-teks shadow-sm outline-none placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/30 ${
                    isPassword ? "pr-11" : ""
                  }`}
                />
                {isPassword && (
                  <button
                    type="button"
                    onClick={() => togglePassword(field.name)}
                    aria-label={
                      isTerlihat
                        ? `Sembunyikan ${field.label.toLowerCase()}`
                        : `Tampilkan ${field.label.toLowerCase()}`
                    }
                    className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3 text-slate-500 hover:text-teks"
                  >
                    <IkonMata terbuka={isTerlihat} />
                  </button>
                )}
              </div>
              {field.name === "password" && (
                <ul className="mt-1.5 space-y-0.5 text-xs">
                  {syaratPassword.map((syarat) => (
                    <li
                      key={syarat.teks}
                      className={syarat.terpenuhi ? "text-sukses" : "text-slate-500"}
                    >
                      {syarat.terpenuhi ? "✓" : "•"} {syarat.teks}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}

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