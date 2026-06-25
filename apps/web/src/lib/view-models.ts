import type { PublicPurchaseData } from "@/lib/types";

export type PurchaseScreenTone = "neutral" | "success" | "warning" | "danger";

export type PurchaseScreenViewModel = {
  tone: PurchaseScreenTone;
  heading: string;
  summary: string;
  showQr: boolean;
  shouldAutoRefresh: boolean;
  primaryCtaLabel: string;
  primaryCtaHref: string;
};

export function toRelativeStorefrontPath(url: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return url;
  }
}

export function buildPurchaseScreenViewModel(
  purchase: PublicPurchaseData
): PurchaseScreenViewModel {
  switch (purchase.purchase_status) {
    case "paid":
      return {
        tone: "success",
        heading: "Товар готов к выдаче",
        summary: "Покажите QR-код на экране постамату.",
        showQr: true,
        shouldAutoRefresh: false,
        primaryCtaLabel: "Открыть кабинет покупателя",
        primaryCtaHref: "/recovery"
      };
    case "cancelled":
      return {
        tone: "warning",
        heading: "Оплата отменена",
        summary: "Покупка не завершена. При необходимости начните заново по QR-коду ячейки.",
        showQr: false,
        shouldAutoRefresh: false,
        primaryCtaLabel: "Вернуться к кабинету",
        primaryCtaHref: "/recovery"
      };
    case "failed":
      return {
        tone: "danger",
        heading: "Оплата не прошла",
        summary: "Провайдер не подтвердил платеж. Если товар еще нужен, начните покупку заново.",
        showQr: false,
        shouldAutoRefresh: false,
        primaryCtaLabel: "Открыть кабинет покупателя",
        primaryCtaHref: "/recovery"
      };
    case "expired":
      return {
        tone: "warning",
        heading: "Резерв завершился",
        summary: "Время на оплату истекло. Отсканируйте QR-код ячейки снова.",
        showQr: false,
        shouldAutoRefresh: false,
        primaryCtaLabel: "Открыть кабинет покупателя",
        primaryCtaHref: "/recovery"
      };
    default:
      return {
        tone: "neutral",
        heading: "Подтверждаем оплату",
        summary: "Как только провайдер пришлет подтверждение, здесь появится QR-код для выдачи.",
        showQr: false,
        shouldAutoRefresh: purchase.purchase_status === "pending",
        primaryCtaLabel: "Открыть кабинет покупателя",
        primaryCtaHref: "/recovery"
      };
  }
}
