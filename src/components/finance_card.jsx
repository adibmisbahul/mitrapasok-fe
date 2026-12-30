import { ACCOUNT_TYPE_META } from "../data/dashboard_data";
import { formatRupiah } from "../data/formatters";

const DEFAULT_ACCOUNT_META = { label: "akun", tone: "neutral" };

export default function FinanceCard({ accounts = [], onNavigate }) {
  return (
    <section className="mp-card mp-fin-card" aria-label="Ringkasan Keuangan">
      <div className="mp-card__head">
        <h2 className="mp-card__title">Keuangan</h2>

        <div className="mp-fin-actions">
          <button
            type="button"
            className="mp-btn mp-btn--neutral"
            onClick={() => onNavigate("finance")}
          >
            Lihat Jurnal
          </button>
          <button
            type="button"
            className="mp-btn mp-btn--primary"
            onClick={() => onNavigate("agent")}
          >
            Jalankan Agen
          </button>
        </div>
      </div>

      {accounts.length > 0 ? (
        <div className="mp-fin-grid">
          {accounts.map((akun) => {
            const typeKey = String(akun.tipe || "").toLowerCase();
            const meta = ACCOUNT_TYPE_META[typeKey] || {
              ...DEFAULT_ACCOUNT_META,
              label: akun.tipe || DEFAULT_ACCOUNT_META.label,
            };

            return (
              <div key={akun.kode} className="mp-fin-item">
                <div className="mp-fin-item__top">
                  <span className="mp-fin-item__name">{akun.nama}</span>
                  <span className={`mp-fin-badge mp-pill--${meta.tone}`}>
                    {meta.label}
                  </span>
                </div>
                <p className="mp-fin-item__value">
                  {formatRupiah(akun.saldo)}
                </p>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="mp-card-empty">Data akun keuangan belum tersedia.</p>
      )}
    </section>
  );
}
