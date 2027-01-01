import { useState } from "react";
import { Navigate } from "react-router-dom";
import axios from "axios";
import "./register.css";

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
    <svg className="register-eye-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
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
      const { data } = await axios.post(
        `${API_URL}/api/register`,
        {
          nama: form.nama.trim(),
          email: form.email.trim(),
          password: form.password,
          role: "staf",
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      // data.token sengaja tidak disimpan, supaya pemilik tetap login
      setSukses(`Akun staf ${data.user.nama} berhasil dibuat`);
      setForm(FORM_KOSONG);
      setTampilPassword(TAMPIL_AWAL);
    } catch (err) {
      if (err.response) {
        // Server merespons dengan status error (4xx / 5xx)
        setError(err.response.data?.message || "Pendaftaran gagal, coba lagi");
      } else {
        // Tidak ada respons dari server (koneksi terputus, server mati, dll.)
        setError("Tidak bisa terhubung ke server");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">
      <form onSubmit={handleSubmit} className="register-card">
        <h1 className="register-title">Daftarkan Staf</h1>

        {error && (
          <p role="alert" className="register-alert register-alert-error">
            {error}
          </p>
        )}
        {sukses && (
          <p role="status" className="register-alert register-alert-success">
            {sukses}
          </p>
        )}

        {FIELDS.map((field) => {
          const isPassword = field.type === "password";
          const isTerlihat = tampilPassword[field.name];

          return (
            <div key={field.name}>
              <label htmlFor={field.name} className="register-label">
                {field.label}
              </label>
              <div className="register-input-wrap">
                <input
                  id={field.name}
                  name={field.name}
                  type={isPassword && isTerlihat ? "text" : field.type}
                  value={form[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  autoComplete={isPassword ? "new-password" : "off"}
                  required
                  className={`register-input${isPassword ? " register-input-password" : ""}`}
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
                    className="register-eye-btn"
                  >
                    <IkonMata terbuka={isTerlihat} />
                  </button>
                )}
              </div>
              {field.name === "password" && (
                <ul className="register-rules">
                  {syaratPassword.map((syarat) => (
                    <li
                      key={syarat.teks}
                      className={syarat.terpenuhi ? "register-rule-met" : "register-rule-pending"}
                    >
                      {syarat.terpenuhi ? "✓" : "•"} {syarat.teks}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}

        <button type="submit" disabled={loading} className="register-submit">
          {loading ? "Memproses..." : "Daftarkan"}
        </button>
      </form>
    </main>
  );
}
