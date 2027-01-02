// src/pages/usePoApproval.jsx
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  INITIAL_PO_APPROVALS,
  INITIAL_PURCHASE_ORDERS,
  STATUS_PO_META,
} from "../data/poApproval_data";

const STORAGE_KEYS = {
  purchaseOrders: "mitrapasok_po_list_v1",
  approvals: "mitrapasok_po_approvals_v1",
};

const statusMetaKeys = Object.keys(STATUS_PO_META || {});
const pickPoStatus = (candidates, fallback) =>
  candidates.find((key) => statusMetaKeys.includes(key)) || fallback;

export const PO_STATUS = {
  PENDING: pickPoStatus(
    ["menunggu", "menunggu_persetujuan", "pending"],
    "menunggu",
  ),
  APPROVED: pickPoStatus(["disetujui", "siap_kirim", "approved"], "disetujui"),
  SENT: pickPoStatus(["dikirim", "sent"], "dikirim"),
  SEND_FAILED: pickPoStatus(["gagal_kirim", "send_failed"], "gagal_kirim"),
  RECEIVED: pickPoStatus(["diterima", "received"], "diterima"),
  REJECTED: pickPoStatus(["ditolak", "rejected"], "ditolak"),
};

const initialApprovalStatuses = (INITIAL_PO_APPROVALS || []).map(
  (item) => item.status,
);
const pickApprovalStatus = (candidates, fallback) =>
  candidates.find((key) => initialApprovalStatuses.includes(key)) || fallback;

export const APPROVAL_STATUS = {
  PENDING: pickApprovalStatus(["menunggu", "pending"], "menunggu"),
  APPROVED: pickApprovalStatus(["disetujui", "approved"], "disetujui"),
  REJECTED: pickApprovalStatus(["ditolak", "rejected"], "ditolak"),
};

function readStorageArray(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeStorageArray(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan jika storage penuh atau diblokir browser
  }
}

function getNextPoNumber(poList) {
  const maxNum = poList.reduce((max, po) => {
    const match = String(po.nomor || "").match(/(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);

  return `PO-${String(maxNum + 1).padStart(3, "0")}`;
}

function resolvePoId(poOrId) {
  if (poOrId && typeof poOrId === "object") {
    return poOrId.id;
  }
  return poOrId;
}

export function usePoApproval(currentUserName = "Pengguna", globalSearch = "") {
  const [purchaseOrders, setPurchaseOrders] = useState(() =>
    readStorageArray(STORAGE_KEYS.purchaseOrders, INITIAL_PURCHASE_ORDERS),
  );
  const [approvals, setApprovals] = useState(() =>
    readStorageArray(STORAGE_KEYS.approvals, INITIAL_PO_APPROVALS),
  );

  // Navigasi tab & filter daftar PO
  const [activeTab, setActiveTab] = useState("approvals");
  const [statusFilter, setStatusFilter] = useState("semua");
  const [metodeFilter, setMetodeFilter] = useState("semua");
  const [localSearch, setLocalSearch] = useState("");

  // State modal
  const [detailPoId, setDetailPoId] = useState(null);
  const [rejectTargetId, setRejectTargetId] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Notifikasi toast ({ type, title, message })
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    writeStorageArray(STORAGE_KEYS.purchaseOrders, purchaseOrders);
  }, [purchaseOrders]);

  useEffect(() => {
    writeStorageArray(STORAGE_KEYS.approvals, approvals);
  }, [approvals]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback((type, titleOrMessage, maybeMessage) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }

    const title = maybeMessage !== undefined ? titleOrMessage : "Informasi";
    const message = maybeMessage !== undefined ? maybeMessage : titleOrMessage;

    setToast({
      id: Date.now(),
      type: type || "info",
      title,
      message,
    });

    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4500);
  }, []);

  // Peta approval per po_id
  const approvalByPoId = useMemo(() => {
    const map = {};
    for (const app of approvals) {
      map[app.po_id] = app;
    }
    return map;
  }, [approvals]);

  const pendingCount = useMemo(
    () => purchaseOrders.filter((po) => po.status === PO_STATUS.PENDING).length,
    [purchaseOrders],
  );

  // Filter daftar PO berdasarkan tab, status, metode bayar, dan pencarian
  const filteredPos = useMemo(() => {
    const localQuery = localSearch.trim().toLowerCase();
    const headerQuery = String(globalSearch || "")
      .trim()
      .toLowerCase();

    return purchaseOrders.filter((po) => {
      if (activeTab === "approvals") {
        if (po.status !== PO_STATUS.PENDING) return false;
      } else if (statusFilter !== "semua" && po.status !== statusFilter) {
        return false;
      }

      if (
        metodeFilter !== "semua" &&
        String(po.metode_bayar || "").toLowerCase() !==
          metodeFilter.toLowerCase()
      ) {
        return false;
      }

      const itemsText = Array.isArray(po.items)
        ? po.items.map((item) => item.nama_produk || "").join(" ")
        : "";
      const haystack = [
        po.nomor,
        po.supplier_nama,
        po.supplier_kontak,
        po.metode_bayar,
        itemsText,
      ]
        .join(" ")
        .toLowerCase();

      if (localQuery && !haystack.includes(localQuery)) return false;
      if (headerQuery && !haystack.includes(headerQuery)) return false;

      return true;
    });
  }, [
    purchaseOrders,
    activeTab,
    statusFilter,
    metodeFilter,
    localSearch,
    globalSearch,
  ]);

  // Data PO yang aktif di modal detail & reject
  const detailPo = useMemo(
    () => purchaseOrders.find((po) => po.id === detailPoId) || null,
    [purchaseOrders, detailPoId],
  );

  const detailApproval = useMemo(
    () => (detailPoId ? approvalByPoId[detailPoId] || null : null),
    [approvalByPoId, detailPoId],
  );

  const rejectTarget = useMemo(
    () => purchaseOrders.find((po) => po.id === rejectTargetId) || null,
    [purchaseOrders, rejectTargetId],
  );

  // Kontrol modal
  const openDetail = useCallback((poOrId) => {
    setDetailPoId(resolvePoId(poOrId));
  }, []);

  const closeDetail = useCallback(() => {
    setDetailPoId(null);
  }, []);

  const openRejectModal = useCallback((poOrId) => {
    setRejectTargetId(resolvePoId(poOrId));
  }, []);

  const closeRejectModal = useCallback(() => {
    setRejectTargetId(null);
  }, []);

  const openCreateModal = useCallback(() => {
    setIsCreateModalOpen(true);
  }, []);

  const closeCreateModal = useCallback(() => {
    setIsCreateModalOpen(false);
  }, []);

  // =========================================================
  // Aksi: Tambah PO Manual
  // =========================================================
  const createManualPo = useCallback(
    (payload) => {
      const nowIso = new Date().toISOString();
      const timestamp = Date.now();
      const nextNumber = getNextPoNumber(purchaseOrders);
      const newPoId = `po-manual-${timestamp}`;

      // Deteksi key harga yang dipakai di data awal agar hitungTotalPo selalu cocok
      const sampleItem = INITIAL_PURCHASE_ORDERS?.[0]?.items?.[0] || {};
      const usesHargaKey =
        "harga" in sampleItem && !("harga_satuan" in sampleItem);

      const newPo = {
        id: newPoId,
        nomor: nextNumber,
        dibuat_pada: nowIso,
        diperbarui_pada: nowIso,
        dibuat_oleh: currentUserName,
        supplier_nama: payload.supplier_nama,
        supplier_kontak: payload.supplier_kontak,
        metode_bayar: payload.metode_bayar,
        status: PO_STATUS.PENDING,
        sumber: "manual",
        alasan_ai:
          payload.catatan ||
          `Dibuat manual oleh ${currentUserName} (di luar rekomendasi agen AI).`,
        catatan: payload.catatan || "",
        items: (payload.items || []).map((item, idx) => {
          const price = Number(item.harga_satuan) || 0;
          return {
            id: `item-manual-${timestamp}-${idx + 1}`,
            nama_produk: item.nama_produk,
            qty: Number(item.qty) || 1,
            satuan: item.satuan || "pcs",
            harga_satuan: price,
            ...(usesHargaKey ? { harga: price } : {}),
          };
        }),
      };

      const newApproval = {
        id: `app-manual-${timestamp}`,
        po_id: newPoId,
        status: APPROVAL_STATUS.PENDING,
        dibuat_pada: nowIso,
        diputuskan_pada: null,
        diputuskan_oleh: null,
        catatan: payload.catatan || "PO manual menunggu persetujuan.",
      };

      setPurchaseOrders((prev) => [newPo, ...prev]);
      setApprovals((prev) => [newApproval, ...prev]);
      setIsCreateModalOpen(false);
      showToast(
        "success",
        "PO Manual Dibuat",
        `${nextNumber} berhasil ditambahkan ke daftar PO dan antrean persetujuan.`,
      );

      return newPo;
    },
    [purchaseOrders, currentUserName, showToast],
  );

  // =========================================================
  // Aksi: Simpan Perubahan Draft (Qty / Metode Bayar / Catatan)
  // =========================================================
  const saveDraft = useCallback(
    (poOrId, draftOrItems, maybeQty) => {
      const poId = resolvePoId(poOrId);
      const target = purchaseOrders.find((po) => po.id === poId);
      if (!target || target.status !== PO_STATUS.PENDING) return;

      const nowIso = new Date().toISOString();

      setPurchaseOrders((prev) =>
        prev.map((po) => {
          if (po.id !== poId) return po;

          // Pola 1: saveDraft(poId, itemKey, nextQty)
          if (maybeQty !== undefined) {
            const qtyNum = Number(maybeQty);
            if (!Number.isFinite(qtyNum) || qtyNum <= 0) return po;

            const updatedItems = (po.items || []).map((item, idx) => {
              const isMatch =
                item.id !== undefined
                  ? item.id === draftOrItems
                  : idx === draftOrItems;
              return isMatch ? { ...item, qty: qtyNum } : item;
            });

            return { ...po, items: updatedItems, diperbarui_pada: nowIso };
          }

          // Pola 2: saveDraft(poId, updatedItemsArray)
          if (Array.isArray(draftOrItems)) {
            return { ...po, items: draftOrItems, diperbarui_pada: nowIso };
          }

          // Pola 3: saveDraft(poId, { items, metode_bayar, catatan, ... })
          if (draftOrItems && typeof draftOrItems === "object") {
            return {
              ...po,
              ...draftOrItems,
              items: Array.isArray(draftOrItems.items)
                ? draftOrItems.items
                : po.items,
              diperbarui_pada: nowIso,
            };
          }

          return po;
        }),
      );

      showToast(
        "success",
        "Perubahan Disimpan",
        `Draft ${target.nomor} berhasil diperbarui.`,
      );
    },
    [purchaseOrders, showToast],
  );

  // =========================================================
  // Aksi: Setujui PO
  // =========================================================
  const approvePo = useCallback(
    (poOrId, optionalDraft) => {
      const poId = resolvePoId(poOrId);
      const target = purchaseOrders.find((po) => po.id === poId);
      if (!target) return;

      const nowIso = new Date().toISOString();

      setPurchaseOrders((prev) =>
        prev.map((po) => {
          if (po.id !== poId) return po;

          let extraPatch = {};
          if (Array.isArray(optionalDraft)) {
            extraPatch = { items: optionalDraft };
          } else if (optionalDraft && typeof optionalDraft === "object") {
            extraPatch = optionalDraft;
          }

          return {
            ...po,
            ...extraPatch,
            status: PO_STATUS.APPROVED,
            disetujui_oleh: currentUserName,
            disetujui_pada: nowIso,
            diperbarui_pada: nowIso,
          };
        }),
      );

      setApprovals((prev) => {
        const exists = prev.some((app) => app.po_id === poId);
        if (!exists) {
          return [
            {
              id: `app-${Date.now()}`,
              po_id: poId,
              status: APPROVAL_STATUS.APPROVED,
              dibuat_pada: target.dibuat_pada || nowIso,
              diputuskan_pada: nowIso,
              diputuskan_oleh: currentUserName,
              catatan: "Disetujui untuk dikirim ke pemasok.",
            },
            ...prev,
          ];
        }
        return prev.map((app) =>
          app.po_id === poId
            ? {
                ...app,
                status: APPROVAL_STATUS.APPROVED,
                diputuskan_pada: nowIso,
                diputuskan_oleh: currentUserName,
                catatan: "Disetujui untuk dikirim ke pemasok.",
              }
            : app,
        );
      });

      showToast(
        "success",
        "PO Disetujui",
        `${target.nomor} disetujui oleh ${currentUserName} dan siap dikirim ke ${target.supplier_nama}.`,
      );
    },
    [purchaseOrders, currentUserName, showToast],
  );

  // =========================================================
  // Aksi: Konfirmasi Tolak PO
  // =========================================================
  const confirmReject = useCallback(
    (poOrIdOrReason, maybeReason) => {
      const poId =
        maybeReason !== undefined
          ? resolvePoId(poOrIdOrReason)
          : rejectTargetId;
      const reasonRaw =
        maybeReason !== undefined ? maybeReason : poOrIdOrReason;

      const target = purchaseOrders.find((po) => po.id === poId);
      if (!target) return;

      const cleanReason = String(reasonRaw || "").trim();
      if (!cleanReason) {
        showToast("error", "Alasan Kosong", "Alasan penolakan wajib diisi.");
        return;
      }

      const nowIso = new Date().toISOString();

      setPurchaseOrders((prev) =>
        prev.map((po) =>
          po.id === poId
            ? {
                ...po,
                status: PO_STATUS.REJECTED,
                alasan_tolak: cleanReason,
                ditolak_oleh: currentUserName,
                ditolak_pada: nowIso,
                diperbarui_pada: nowIso,
              }
            : po,
        ),
      );

      setApprovals((prev) => {
        const exists = prev.some((app) => app.po_id === poId);
        if (!exists) {
          return [
            {
              id: `app-${Date.now()}`,
              po_id: poId,
              status: APPROVAL_STATUS.REJECTED,
              dibuat_pada: target.dibuat_pada || nowIso,
              diputuskan_pada: nowIso,
              diputuskan_oleh: currentUserName,
              catatan: cleanReason,
            },
            ...prev,
          ];
        }
        return prev.map((app) =>
          app.po_id === poId
            ? {
                ...app,
                status: APPROVAL_STATUS.REJECTED,
                diputuskan_pada: nowIso,
                diputuskan_oleh: currentUserName,
                catatan: cleanReason,
              }
            : app,
        );
      });

      setRejectTargetId(null);
      setDetailPoId(null);
      showToast(
        "info",
        "PO Ditolak",
        `${target.nomor} ditolak dengan alasan: "${cleanReason}"`,
      );
    },
    [purchaseOrders, rejectTargetId, currentUserName, showToast],
  );

  // =========================================================
  // Aksi: Kirim PO ke Pemasok & Konfirmasi Barang Diterima
  // =========================================================
  const sendPo = useCallback(
    (poOrId) => {
      const poId = resolvePoId(poOrId);
      const target = purchaseOrders.find((po) => po.id === poId);
      if (!target) return;

      const nowIso = new Date().toISOString();
      setPurchaseOrders((prev) =>
        prev.map((po) =>
          po.id === poId
            ? {
                ...po,
                status: PO_STATUS.SENT,
                dikirim_pada: nowIso,
                error_kirim: null,
                diperbarui_pada: nowIso,
              }
            : po,
        ),
      );

      showToast(
        "success",
        "PO Dikirim",
        `${target.nomor} berhasil dikirim ke ${target.supplier_nama}.`,
      );
    },
    [purchaseOrders, showToast],
  );

  const receivePo = useCallback(
    (poOrId) => {
      const poId = resolvePoId(poOrId);
      const target = purchaseOrders.find((po) => po.id === poId);
      if (!target) return;

      const nowIso = new Date().toISOString();
      setPurchaseOrders((prev) =>
        prev.map((po) =>
          po.id === poId
            ? {
                ...po,
                status: PO_STATUS.RECEIVED,
                diterima_pada: nowIso,
                diperbarui_pada: nowIso,
              }
            : po,
        ),
      );

      showToast(
        "success",
        "Barang Diterima",
        `Penerimaan barang untuk ${target.nomor} berhasil dikonfirmasi.`,
      );
    },
    [purchaseOrders, showToast],
  );

  return {
    // Data utama & filter
    purchaseOrders,
    approvals,
    filteredPos,
    pendingCount,
    activeTab,
    setActiveTab,
    statusFilter,
    setStatusFilter,
    metodeFilter,
    setMetodeFilter,
    localSearch,
    setLocalSearch,

    // Toast
    toast,
    showToast,
    dismissToast,

    // Modal Detail
    detailPo,
    detailApproval,
    openDetail,
    closeDetail,

    // Modal Reject
    rejectTarget,
    openRejectModal,
    closeRejectModal,
    confirmReject,

    // Modal Buat PO Manual
    isCreateModalOpen,
    openCreateModal,
    closeCreateModal,
    createManualPo,

    // Aksi PO
    saveDraft,
    approvePo,
    sendPo,
    receivePo,
  };
}

export default usePoApproval;
