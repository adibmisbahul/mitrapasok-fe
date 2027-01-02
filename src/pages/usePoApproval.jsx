// src/pages/poApproval/usePoApproval.js
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  INITIAL_PO_APPROVALS,
  INITIAL_PURCHASE_ORDERS,
} from "../data/poApproval_data";

export const PO_STATUS = {
  PENDING: "menunggu_persetujuan",
  APPROVED: "disetujui",
  SENT: "dikirim",
  SEND_FAILED: "gagal_kirim",
  RECEIVED: "diterima",
  REJECTED: "ditolak",
};

export const APPROVAL_STATUS = {
  PENDING: "menunggu",
  APPROVED: "disetujui",
  REJECTED: "ditolak",
};

const clonePurchaseOrders = (orders) =>
  orders.map((po) => ({
    ...po,
    items: po.items.map((item) => ({ ...item })),
  }));

const cloneApprovals = (list) => list.map((apv) => ({ ...apv }));

export function usePoApproval(currentUserName, globalSearch = "") {
  const [activeTab, setActiveTab] = useState("approvals");
  const [statusFilter, setStatusFilter] = useState("semua");
  const [metodeFilter, setMetodeFilter] = useState("semua");
  const [localSearch, setLocalSearch] = useState("");

  const [purchaseOrders, setPurchaseOrders] = useState(() =>
    clonePurchaseOrders(INITIAL_PURCHASE_ORDERS),
  );
  const [approvals, setApprovals] = useState(() =>
    cloneApprovals(INITIAL_PO_APPROVALS),
  );

  const [detailPoId, setDetailPoId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((type, title, message) => {
    setToast({ id: Date.now(), type, title, message });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  // Auto-tutup toast setelah 5 detik agar tidak memenuhi layar kecil
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  const pendingCount = useMemo(
    () =>
      approvals.filter((apv) => apv.status === APPROVAL_STATUS.PENDING).length,
    [approvals],
  );

  const filteredPos = useMemo(() => {
    const keyword = (localSearch.trim() || globalSearch.trim()).toLowerCase();

    return purchaseOrders.filter((po) => {
      if (activeTab === "approvals" && po.status !== PO_STATUS.PENDING) {
        return false;
      }
      if (
        activeTab === "po_list" &&
        statusFilter !== "semua" &&
        po.status !== statusFilter
      ) {
        return false;
      }
      if (metodeFilter !== "semua" && po.metode_bayar !== metodeFilter) {
        return false;
      }
      if (!keyword) return true;

      return (
        po.nomor.toLowerCase().includes(keyword) ||
        po.supplier_nama.toLowerCase().includes(keyword) ||
        po.items.some((item) =>
          item.nama_produk.toLowerCase().includes(keyword),
        )
      );
    });
  }, [
    purchaseOrders,
    activeTab,
    statusFilter,
    metodeFilter,
    localSearch,
    globalSearch,
  ]);

  const detailPo = useMemo(
    () => purchaseOrders.find((po) => po.id === detailPoId) || null,
    [purchaseOrders, detailPoId],
  );

  const detailApproval = useMemo(
    () =>
      detailPo
        ? approvals.find((apv) => apv.po_id === detailPo.id) || null
        : null,
    [approvals, detailPo],
  );

  // PUT /api/purchase-orders/:id
  const saveDraft = useCallback(
    (poId, payload) => {
      const targetPo = purchaseOrders.find((po) => po.id === poId);
      if (!targetPo || targetPo.status !== PO_STATUS.PENDING) {
        showToast(
          "error",
          "409 Konflik",
          "Hanya draf PO menunggu persetujuan yang bisa diubah.",
        );
        return false;
      }

      setPurchaseOrders((prev) =>
        prev.map((po) => {
          if (po.id !== poId) return po;
          return {
            ...po,
            metode_bayar: payload.metodeBayar,
            items: po.items.map((item) => {
              const updated = payload.items.find(
                (entry) => entry.productId === item.product_id,
              );
              return updated ? { ...item, qty: updated.qty } : item;
            }),
          };
        }),
      );

      showToast(
        "success",
        `Draf ${targetPo.nomor} Diperbarui`,
        `Metode bayar (${payload.metodeBayar}) & qty item berhasil disimpan.`,
      );
      return true;
    },
    [purchaseOrders, showToast],
  );

  // POST /api/approvals/:id/approve
  const approvePo = useCallback(
    (approvalId) => {
      const targetApv = approvals.find((apv) => apv.id === approvalId);
      if (!targetApv) return;

      if (targetApv.status !== APPROVAL_STATUS.PENDING) {
        showToast(
          "error",
          "409 Sudah Diputuskan",
          "Persetujuan ini sudah diputuskan sebelumnya.",
        );
        return;
      }

      const targetPo = purchaseOrders.find((po) => po.id === targetApv.po_id);
      const nowIso = new Date().toISOString();

      setApprovals((prev) =>
        prev.map((apv) =>
          apv.id === approvalId
            ? {
                ...apv,
                status: APPROVAL_STATUS.APPROVED,
                diputus_oleh_nama: currentUserName,
                diputus_pada: nowIso,
              }
            : apv,
        ),
      );

      setPurchaseOrders((prev) =>
        prev.map((po) =>
          po.id === targetApv.po_id ? { ...po, status: PO_STATUS.SENT } : po,
        ),
      );

      showToast(
        "success",
        `${targetPo?.nomor || "PO"} Disetujui & Dikirim`,
        "PO telah dikirim ke pemasok dan siap ditandai diterima.",
      );
    },
    [approvals, purchaseOrders, currentUserName, showToast],
  );

  const openRejectModal = useCallback((approval, po) => {
    setRejectTarget({ approval, po });
  }, []);

  const closeRejectModal = useCallback(() => {
    setRejectTarget(null);
  }, []);

  // POST /api/approvals/:id/reject
  const confirmReject = useCallback(
    (approvalId, catatan) => {
      const targetApv = approvals.find((apv) => apv.id === approvalId);
      if (!targetApv || targetApv.status !== APPROVAL_STATUS.PENDING) {
        showToast(
          "error",
          "409 Sudah Diputuskan",
          "Persetujuan ini sudah diputuskan.",
        );
        setRejectTarget(null);
        return;
      }

      const targetPo = purchaseOrders.find((po) => po.id === targetApv.po_id);
      const nowIso = new Date().toISOString();

      setApprovals((prev) =>
        prev.map((apv) =>
          apv.id === approvalId
            ? {
                ...apv,
                status: APPROVAL_STATUS.REJECTED,
                diputus_oleh_nama: currentUserName,
                diputus_pada: nowIso,
                catatan,
              }
            : apv,
        ),
      );

      setPurchaseOrders((prev) =>
        prev.map((po) =>
          po.id === targetApv.po_id
            ? { ...po, status: PO_STATUS.REJECTED }
            : po,
        ),
      );

      setRejectTarget(null);
      showToast(
        "info",
        `${targetPo?.nomor || "PO"} Ditolak`,
        `Alasan tercatat: "${catatan}".`,
      );
    },
    [approvals, purchaseOrders, currentUserName, showToast],
  );

  // POST /api/purchase-orders/:id/send
  const sendPo = useCallback(
    (poId) => {
      const targetPo = purchaseOrders.find((po) => po.id === poId);
      const canSend =
        targetPo &&
        [PO_STATUS.APPROVED, PO_STATUS.SEND_FAILED].includes(targetPo.status);

      if (!canSend) {
        showToast("error", "409 Tidak Valid", "Status PO tidak siap kirim.");
        return;
      }

      setPurchaseOrders((prev) =>
        prev.map((po) =>
          po.id === poId ? { ...po, status: PO_STATUS.SENT } : po,
        ),
      );

      showToast(
        "success",
        `${targetPo.nomor} Terkirim`,
        `PO berhasil dikirim ke ${targetPo.supplier_nama}.`,
      );
    },
    [purchaseOrders, showToast],
  );

  // POST /api/purchase-orders/:id/receive
  const receivePo = useCallback(
    (poId) => {
      const targetPo = purchaseOrders.find((po) => po.id === poId);
      if (!targetPo) return;

      if (targetPo.status === PO_STATUS.RECEIVED) {
        showToast(
          "error",
          "409 Sudah Diterima",
          `${targetPo.nomor} sudah pernah diterima.`,
        );
        return;
      }

      if (targetPo.status !== PO_STATUS.SENT) {
        showToast(
          "error",
          "409 Status Tidak Valid",
          "Hanya PO berstatus Dikirim yang bisa diterima.",
        );
        return;
      }

      const nowIso = new Date().toISOString();
      setPurchaseOrders((prev) =>
        prev.map((po) =>
          po.id === poId
            ? {
                ...po,
                status: PO_STATUS.RECEIVED,
                diterima_oleh: currentUserName,
                diterima_pada: nowIso,
              }
            : po,
        ),
      );

      showToast(
        "success",
        `Barang ${targetPo.nomor} Diterima`,
        "Stok bertambah & draf jurnal otomatis dibuat (persetujuan di Akun & Jurnal).",
      );
    },
    [purchaseOrders, currentUserName, showToast],
  );

  return {
    purchaseOrders,
    approvals,
    filteredPos,
    pendingCount,
    detailPo,
    detailApproval,
    rejectTarget,
    toast,

    activeTab,
    setActiveTab,
    statusFilter,
    setStatusFilter,
    metodeFilter,
    setMetodeFilter,
    localSearch,
    setLocalSearch,

    openDetail: setDetailPoId,
    closeDetail: () => setDetailPoId(null),
    openRejectModal,
    closeRejectModal,
    saveDraft,
    approvePo,
    confirmReject,
    sendPo,
    receivePo,
    showToast,
    dismissToast,
  };
}
