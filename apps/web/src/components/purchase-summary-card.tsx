import Link from "next/link";

import { PickupQrPanel } from "@/components/pickup-qr-panel";
import type { PublicPurchaseData } from "@/lib/types";

function formatMoney(priceMinor: number, currencyCode: string): string {
  return `${(priceMinor / 100).toFixed(2)} ${currencyCode}`;
}

function statusTone(status: string): "neutral" | "success" | "warning" | "danger" {
  switch (status) {
    case "paid":
      return "success";
    case "cancelled":
    case "expired":
      return "warning";
    case "failed":
    case "refunded":
      return "danger";
    default:
      return "neutral";
  }
}

function statusLabel(status: string): string {
  switch (status) {
    case "paid":
      return "Оплачено";
    case "pending":
      return "Ожидает подтверждения";
    case "cancelled":
      return "Отменено";
    case "failed":
      return "Оплата не прошла";
    case "expired":
      return "Резерв истек";
    case "refunded":
      return "Возвращено";
    default:
      return "Статус обновляется";
  }
}

export async function PurchaseSummaryCard({
  purchase,
  showDashboardLinks = false
}: {
  purchase: PublicPurchaseData;
  showDashboardLinks?: boolean;
}) {
  const statusToneName = statusTone(purchase.purchase_status);
  return (
    <article className="list-card stack">
      <div className="row-between">
        <div className="stack-tight">
          <span className={`badge ${statusToneName}`}>{statusLabel(purchase.purchase_status)}</span>
          <h2 className="heading-lg">{purchase.good.name}</h2>
        </div>
        <div className="price-chip small">
          {formatMoney(purchase.good.price_minor, purchase.good.currency_code)}
        </div>
      </div>
      <div className="stack-tight">
        <p className="muted">{purchase.message}</p>
        <p className="meta-line">
          Заказ {purchase.order_ref} · {purchase.locker.locker_ref} · {purchase.locker.cell_id}
        </p>
        <p className="meta-line">Покупатель: {purchase.buyer.email_hint}</p>
      </div>
      {purchase.pickup.has_pickup_right && purchase.pickup.qr_payload ? (
        <PickupQrPanel
          payload={purchase.pickup.qr_payload}
          lockerRef={purchase.locker.locker_ref}
          cellId={purchase.locker.cell_id}
        />
      ) : null}
      {purchase.pickup.pickup_expires_at ? (
        <div className="status-note neutral">
          <strong>Право выдачи действует до:</strong>
          <p>{purchase.pickup.pickup_expires_at}</p>
        </div>
      ) : null}
      {showDashboardLinks ? (
        <div className="button-pair compact">
          <Link href="/recovery" className="ghost-button">
            Обновить кабинет
          </Link>
          <Link href="/recovery/request" className="ghost-button">
            Новая recovery-ссылка
          </Link>
        </div>
      ) : null}
    </article>
  );
}
