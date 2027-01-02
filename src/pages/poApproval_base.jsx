// src/pages/poApproval_base.jsx
import React, { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../layouts/sidebar";
import Header from "../layouts/header";
import { MENU_GROUPS } from "../data/dashboard_data";
import { usePoApproval } from "./usePoApproval";
import PoSummaryBar from "../components/poSummary_bar";
import PoListPanel from "../components/poList_panel";
import PoDetailModal from "../components/poDetail_modal";
import PoRejectModal from "../components/poReject_modal";
import PoCreateModal from "../components/poCreate_modal";
import "./dashboard.css";
import "./poApproval.css";

const ALL_MENU_ITEMS = MENU_GROUPS.flatMap((group) => group.items || []);

const DASHBOARD_MENU_ID =
  ALL_MENU_ITEMS.find(
    (item) =>
      item.icon === "dashboard" || item.id.toLowerCase().includes("dash"),
  )?.id || "overview";

const PO_MENU_ID =
  ALL_MENU_ITEMS.find(
    (item) =>
      item.icon === "cart" ||
      item.id.toLowerCase().includes("po") ||
      item.label.toLowerCase().includes("po") ||
      item.label.toLowerCase().includes("persetujuan"),
  )?.id || "po";

export default function PoApprovalPage() {
  const navigate = useNavigate();
  const currentUserName = localStorage.getItem("nama") || "Pengguna";

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");

  const poState = usePoApproval(currentUserName, globalSearch);

  const handleSelectMenu = useCallback(
    (menuId) => {
      setIsMobileMenuOpen(false);
      if (menuId === PO_MENU_ID) return;
      if (menuId === DASHBOARD_MENU_ID) {
        navigate("/dashboard");
        return;
      }
      const clicked = ALL_MENU_ITEMS.find((item) => item.id === menuId);
      poState.showToast(
        "info",
        `Menu ${clicked?.label || menuId}`,
        "Halaman fitur ini belum dibuat. Rute aktif saat ini: Dashboard dan PO & Persetujuan.",
      );
    },
    [navigate, poState],
  );

  const showLabels = isSidebarOpen || isMobileMenuOpen;

  return (
    <div className="mp-shell">
      {isMobileMenuOpen && (
        <div
          className="mp-overlay"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <Sidebar
        activeMenu={PO_MENU_ID}
        isCollapsed={!isSidebarOpen}
        isMobileOpen={isMobileMenuOpen}
        showLabels={showLabels}
        onSelectMenu={handleSelectMenu}
      />

      <div className="mp-content">
        <Header
          isSidebarOpen={isSidebarOpen}
          isMobileMenuOpen={isMobileMenuOpen}
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
          userProfile={{ nama: currentUserName }}
          notifCount={poState.pendingCount}
          onNotifClick={() => poState.setActiveTab("approvals")}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        />

        <main className="mp-main poa-main">
          <div className="poa-container">
            <PoSummaryBar
              purchaseOrders={poState.purchaseOrders}
              approvals={poState.approvals}
            />

            {poState.toast && (
              <div
                className={`poa-toast is-${poState.toast.type}`}
                role="status"
                aria-live="polite"
              >
                <div className="poa-toast-body">
                  <strong>{poState.toast.title}</strong> —{" "}
                  {poState.toast.message}
                </div>
                <button
                  type="button"
                  className="poa-close-btn"
                  onClick={poState.dismissToast}
                  aria-label="Tutup notifikasi"
                >
                  &times;
                </button>
              </div>
            )}

            <div className="poa-workspace-single">
              <PoListPanel
                activeTab={poState.activeTab}
                onChangeTab={poState.setActiveTab}
                pendingCount={poState.pendingCount}
                totalPoCount={poState.purchaseOrders.length}
                filteredPos={poState.filteredPos}
                onOpenDetail={poState.openDetail}
                onOpenCreate={poState.openCreateModal}
                statusFilter={poState.statusFilter}
                onChangeStatusFilter={poState.setStatusFilter}
                metodeFilter={poState.metodeFilter}
                onChangeMetodeFilter={poState.setMetodeFilter}
                localSearch={poState.localSearch}
                onChangeLocalSearch={poState.setLocalSearch}
              />
            </div>
          </div>
        </main>
      </div>

      <PoDetailModal
        po={poState.detailPo}
        approval={poState.detailApproval}
        userName={currentUserName}
        onClose={poState.closeDetail}
        onSaveDraft={poState.saveDraft}
        onApprove={poState.approvePo}
        onOpenReject={poState.openRejectModal}
        onSendPo={poState.sendPo}
        onReceivePo={poState.receivePo}
      />

      <PoRejectModal
        target={poState.rejectTarget}
        onClose={poState.closeRejectModal}
        onConfirmReject={poState.confirmReject}
      />

      <PoCreateModal
        isOpen={poState.isCreateModalOpen}
        onClose={poState.closeCreateModal}
        onSubmit={poState.createManualPo}
      />
    </div>
  );
}
