// src/pages/poApproval/poSummary_bar.jsx
import React, { useMemo } from "react";
import Icon from "../layouts/icon";
import { formatRupiah, hitungTotalPo } from "../data/poApproval_data";
import { APPROVAL_STATUS, PO_STATUS } from "../pages/usePoApproval";

export default function PoSummaryBar({ purchaseOrders, approvals }) {
  const kpiCards = useMemo(() => {
    const poMap = new Map(purchaseOrders.map((po) => [po.id, po]));

    const pendingApprovals = approvals.filter(
      (apv) => apv.status === APPROVAL_STATUS.PENDING,
    );
    const pendingTotal = pendingApprovals.reduce((sum, apv) => {
      const po = poMap.get(apv.po_id);
      return sum + (po ? hitungTotalPo(po.items) : 0);
    }, 0);

    const readyOrFailedCount = purchaseOrders.filter(
      (po) =>
        po.status === PO_STATUS.APPROVED || po.status === PO_STATUS.SEND_FAILED,
    ).length;
    const failedCount = purchaseOrders.filter(
      (po) => po.status === PO_STATUS.SEND_FAILED,
    ).length;

    const sentCount = purchaseOrders.filter(
      (po) => po.status === PO_STATUS.SENT,
    ).length;

    const receivedPos = purchaseOrders.filter(
      (po) => po.status === PO_STATUS.RECEIVED,
    );
    const receivedTotal = receivedPos.reduce(
      (sum, po) => sum + hitungTotalPo(po.items),
      0,
    );

    return [
      {
        id: "pending",
        label: "Menunggu Persetujuan",
        icon: "bell",
        tone: "warning",
        value: `${pendingApprovals.length} PO`,
        meta: formatRupiah(pendingTotal),
      },
      {
        id: "ready",
        label: "Siap Kirim / Gagal",
        icon: "store",
        tone: "danger",
        value: `${readyOrFailedCount} PO`,
        meta: failedCount > 0 ? `${failedCount} gagal kirim` : "Siap dikirim",
      },
      {
        id: "sent",
        label: "Dalam Pengiriman",
        icon: "cart",
        tone: "primary",
        value: `${sentCount} PO`,
        meta: "Menunggu konfirmasi diterima",
      },
      {
        id: "received",
        label: "Barang Diterima",
        icon: "package",
        tone: "success",
        value: `${receivedPos.length} PO`,
        meta: formatRupiah(receivedTotal),
      },
    ];
  }, [purchaseOrders, approvals]);

  return (
    <section className="poa-top-section" aria-label="Ringkasan Purchase Order">
      <div className="poa-kpi-grid">
        {kpiCards.map((card) => (
          <article key={card.id} className="poa-kpi-card">
            <div className="poa-kpi-top">
              <span className="poa-kpi-label">{card.label}</span>
              <span
                className={`poa-kpi-icon is-${card.tone}`}
                aria-hidden="true"
              >
                <Icon name={card.icon} size={15} />
              </span>
            </div>
            <div className="poa-kpi-bottom">
              <strong className="poa-kpi-value">{card.value}</strong>
              <span className="poa-kpi-meta">{card.meta}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
