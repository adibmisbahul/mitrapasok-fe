import { useMemo, useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./dashboard.css";
import Stok from "./stok";
import Sidebar from "../layouts/sidebar";
import Header from "../layouts/header";
import FinanceCard from "../components/finance_card";
import ApprovalStatusCard from "../components/approvalStatus_card";
import AgentStatusCard from "../components/agentStatus_card";
import PriceComparisonCard from "../components/priceComparison_card";
import PoApprovalCard from "../components/poApproval_card";
import OperationalPanelCard from "../components/operationalPanel_card";
import axios from "axios";

import {
  INITIAL_ACTIVITY_LOGS,
  INITIAL_AGENT_TASKS,
  INITIAL_APPROVALS,
  INITIAL_CATALOG,
  INITIAL_PO_HISTORY,
  INITIAL_PO_QUEUE,
  INITIAL_PRICE_COMPARISON,
  INITIAL_TREND_SERIES,
  SUPPLIER_STATS,
  USER_PROFILE,
} from "../data/dashboard_data";
import { formatShortDate, formatShortDateTime } from "../data/formatters";
import { data } from "react-router-dom";

const calcPoTotal = (items = []) =>
  items.reduce((sum, item) => sum + item.qty * item.harga, 0);

function Dashboard() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("nama");
    localStorage.removeItem("token");
    navigate("/", { replace: true });
  };
  const [activeMenu, setActiveMenu] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  /* State data dinaikkan ke sini agar aksi di Card 5 langsung menyinkronkan
     Card 2 (Status Persetujuan) dan Card 6 (Riwayat PO & Log Aktivitas).
     Saat API backend siap, ganti state ini dengan data dari hook/fetch. */
  const [poQueue, setPoQueue] = useState([]);
  const [approvals, setApprovals] = useState();
  const [history, setHistory] = useState([]);
  const [logs, setLogs] = useState(INITIAL_ACTIVITY_LOGS);
  const [poFeedback, setPoFeedback] = useState(null);
  const logSeqRef = useRef(0);
  const token = localStorage.getItem("token");
  const [account, setAccount] = useState([]);

  const getDataPoQueue = async () => {
    const config = { headers: { Authorization: `Bearer ${token}` } };

    try {
      const { data } = await axios.get(
        `http://localhost:3000/api/approvals?status=menunggu`,
        config,
      );

      const list = await Promise.all(
        data
          .filter((a) => a.tipe === "po")
          .map(async (a) => {
            const res = await axios.get(
              `http://localhost:3000/api/purchase-orders/${a.refId}`,
              config,
            );
            return { ...res.data, approvalId: a.id };
          }),
      );

      console.log("po queue ->", list);
      setPoQueue(list);
    } catch (error) {
      console.log(error.response?.data?.message || error.message);
    } finally {
      // setLoading(false);
    }
  };

  const getHistoryPo = async () => {
    try {
      const response = await axios.get(
        "http://localhost:3000/api/purchase-orders",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      const data = response.data;
      setHistory(data);
    } catch (error) {
      console.log(error);
    }
  };

  const GetDataApprovals = async () => {
    try {
      const response = await axios.get("http://localhost:3000/api/approvals", {
        params: { status: "semua" },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const list = Array.isArray(response.data)
        ? response.data
        : (response.data?.data ?? []);

      let menunggu = 0;
      let approved = 0;
      let rejected = 0;

      for (let i = 0; i < list.length; i++) {
        const status = String(list[i]?.status ?? "").toLowerCase();

        if (status === "menunggu" || status === "pending") {
          menunggu++;
        } else if (status === "approved" || status === "disetujui") {
          approved++;
        } else if (status === "rejected" || status === "ditolak") {
          rejected++;
        }
      }

      const totalDataApproval = [
        { key: "pending", label: "Menunggu", count: menunggu },
        { key: "approved", label: "Disetujui", count: approved },
        { key: "rejected", label: "Ditolak", count: rejected },
      ];
      setApprovals(totalDataApproval);
    } catch (error) {
      console.error("Gagal mengambil data approvals:", error);
      throw error;
    }
  };

  const getLogActivity = async () => {
    const response = await axios("http://localhost:3000/api/logs", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    setLogs(response.data);
  };

  const getDataAccount = async () => {
    const response = await axios("http://localhost:3000/api/dashboard", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const data = [
      {
        kode: "1101",
        nama: "Kas",
        tipe: "aset",
        saldo: response.data.saldoKas,
      },
      {
        kode: "1201",
        nama: "Pembelian",
        tipe: "aset",
        saldo: response.data.pembelianBulanIni,
      },
      {
        kode: "2101",
        nama: "Utang",
        tipe: "utang",
        saldo: response.data.utang,
      },
      {
        kode: "3101",
        nama: "Jumlah Menunggu",
        tipe: "modal",
        saldo: response.data.jumlahMenunggu,
      },
    ];
    // console.log(response.data);
    setAccount(data);
  };

  useEffect(() => {
    getDataAccount();
    getLogActivity();
    GetDataApprovals();
    getHistoryPo();
    getDataPoQueue();
  }, []);

  // console.log("logs -> ", logs)
  const createLogId = () => {
    logSeqRef.current += 1;
    return `log-${Date.now()}-${logSeqRef.current}`;
  };

  const showLabels = sidebarOpen || mobileMenuOpen;

  const lowStockCount = useMemo(
    () => INITIAL_CATALOG.filter((item) => item.stok < item.stokMin).length,
    [],
  );

  const handleSelectMenu = (id) => {
    setMobileMenuOpen(false);
    if (id === "po") {
      navigate("/po-approval");
      return;
    }
    setActiveMenu(id);
  };

  const handleUpdatePoItems = (poId, updatedItems) => {
    const targetPo = poQueue.find((po) => po.id === poId);
    if (!targetPo) return;

    const newTotal = calcPoTotal(updatedItems);

    setPoQueue((prev) =>
      prev.map((po) => (po.id === poId ? { ...po, items: updatedItems } : po)),
    );
    setHistory((prev) =>
      prev.map((entry) =>
        entry.nomor === targetPo.nomor ? { ...entry, total: newTotal } : entry,
      ),
    );
    setLogs((prev) => [
      {
        id: createLogId(),
        pelaku: "user",
        aksi: "Ubah draf PO",
        detail: `${USER_PROFILE.name} memperbarui qty ${targetPo.nomor} (${targetPo.pemasok})`,
        waktu: formatShortDateTime(),
      },
      ...prev,
    ]);
    setPoFeedback({
      type: "info",
      text: `Qty ${targetPo.nomor} diperbarui.`,
    });
  };

  const handleDecidePo = (poId, status, noteText = "") => {
    const targetPo = poQueue.find((po) => po.id === poId);
    if (!targetPo) return;

    const cleanNote = noteText.trim();
    const isApproved = status === "approved";
    const actionLabel = isApproved ? "Setujui PO" : "Tolak PO";
    const actionPast = isApproved ? "disetujui" : "ditolak";
    const total = calcPoTotal(targetPo.items);

    setPoQueue((prev) => prev.filter((po) => po.id !== poId));

    setApprovals((prev) =>
      prev.map((entry) => {
        if (entry.key === "pending") {
          return { ...entry, count: Math.max(0, entry.count - 1) };
        }
        if (entry.key === status) {
          return { ...entry, count: entry.count + 1 };
        }
        return entry;
      }),
    );

    setHistory((prev) => {
      const exists = prev.some((entry) => entry.nomor === targetPo.nomor);
      if (exists) {
        return prev.map((entry) =>
          entry.nomor === targetPo.nomor ? { ...entry, total, status } : entry,
        );
      }
      return [
        {
          id: `h-${targetPo.id}`,
          nomor: targetPo.nomor,
          pemasok: targetPo.pemasok,
          metodeBayar: targetPo.metodeBayar,
          total,
          tanggal: formatShortDate(),
          status,
        },
        ...prev,
      ];
    });

    setLogs((prev) => [
      {
        id: createLogId(),
        pelaku: "user",
        aksi: actionLabel,
        detail: `${USER_PROFILE.name} ${isApproved ? "menyetujui" : "menolak"} ${targetPo.nomor} (${targetPo.pemasok})${cleanNote ? ` — "${cleanNote}"` : ""}`,
        waktu: formatShortDateTime(),
      },
      ...prev,
    ]);

    setPoFeedback({
      type: status,
      text: `${targetPo.nomor} ${actionPast}${cleanNote ? ` · "${cleanNote}"` : ""}`,
    });
  };

  const handleResetDemoPo = () => {
    setPoQueue(poQueue);
    setApprovals(INITIAL_APPROVALS);
    setHistory(history);
    setLogs(logs);
    setPoFeedback(null);
  };

  return (
    <div className="mp-shell">
      {mobileMenuOpen && (
        <div
          className="mp-overlay"
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <Sidebar
        activeMenu={activeMenu}
        isCollapsed={!sidebarOpen}
        isMobileOpen={mobileMenuOpen}
        showLabels={showLabels}
        onSelectMenu={handleSelectMenu}
      />

      <div className="mp-content">
        <Header
          isSidebarOpen={sidebarOpen}
          isMobileMenuOpen={mobileMenuOpen}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          userProfile={USER_PROFILE}
          notifCount={poQueue.length}
          onNotifClick={() => handleSelectMenu("po")}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          onLogout={handleLogout}
        />

        <main className="mp-main">
          {activeMenu === "overview" ? (
            <div className="mp-bento">
              <FinanceCard accounts={account} onNavigate={handleSelectMenu} />
              <ApprovalStatusCard
                approvals={approvals}
                lowStockCount={lowStockCount}
                onNavigate={handleSelectMenu}
              />
              <AgentStatusCard
                tasks={INITIAL_AGENT_TASKS}
                supplierStats={SUPPLIER_STATS}
                onNavigate={handleSelectMenu}
              />
              <PriceComparisonCard
                items={INITIAL_PRICE_COMPARISON}
                onNavigate={handleSelectMenu}
              />
              <PoApprovalCard
                queue={poQueue}
                feedback={poFeedback}
                onClearFeedback={() => setPoFeedback(null)}
                onUpdateItems={handleUpdatePoItems}
                onDecide={handleDecidePo}
                onResetDemo={handleResetDemoPo}
              />
              <OperationalPanelCard
                catalog={INITIAL_CATALOG}
                history={history}
                trendSeries={INITIAL_TREND_SERIES}
                logs={INITIAL_ACTIVITY_LOGS}
                searchQuery={searchQuery}
              />
            </div>
          ) : activeMenu === "inventory" ? (
            <Stok searchQuery={searchQuery} />
          ) : (
            <div className="mp-empty" />
          )}
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
