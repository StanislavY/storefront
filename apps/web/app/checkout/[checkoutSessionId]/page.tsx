import Link from "next/link";
import { redirect } from "next/navigation";

import { StatusRefresh } from "@/components/status-refresh";
import { PurchaseSummaryCard } from "@/components/purchase-summary-card";
import {
  getCheckoutView,
  recordCheckoutReturnSeen,
  StorefrontCoreError
} from "@/lib/api";
import { readCheckoutContext } from "@/lib/cookies";
import { buildPurchaseScreenViewModel, toRelativeStorefrontPath } from "@/lib/view-models";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function readString(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
}

function buildStatusPath(params: {
  checkoutSessionId: string;
  publicStatusUrl?: string;
}): string {
  if (params.publicStatusUrl) {
    return toRelativeStorefrontPath(params.publicStatusUrl);
  }
  return `/recovery/request?from=checkout-${encodeURIComponent(params.checkoutSessionId)}`;
}

export default async function CheckoutPage({
  params,
  searchParams
}: {
  params: Promise<{ checkoutSessionId: string }>;
  searchParams: SearchParams;
}) {
  const { checkoutSessionId } = await params;
  const query = await searchParams;
  const checkoutContext = await readCheckoutContext();
  const providerName = readString(query.provider);
  const returned = readString(query.returned) === "1";
  const publicStatusPath = buildStatusPath({
    checkoutSessionId,
    publicStatusUrl: checkoutContext?.publicStatusUrl
  });

  if (returned) {
    try {
      await recordCheckoutReturnSeen(checkoutSessionId, providerName || "sim-provider");
    } catch {
      // Статус покупки всё равно останется source of truth в core,
      // поэтому для покупателя лучше продолжить сценарий, чем застрять на return-screen.
    }
    if (checkoutContext?.publicStatusUrl) {
      redirect(publicStatusPath);
    }
    try {
      const checkout = await getCheckoutView(checkoutSessionId);
      const viewModel = buildPurchaseScreenViewModel(checkout);

      return (
        <main className="page-shell stack">
          <StatusRefresh
            enabled={viewModel.shouldAutoRefresh}
            pollAfterSec={checkout.poll_after_sec ?? undefined}
            maxRefreshes={8}
          />
          <section className="hero-card stack">
            <span className={`badge ${viewModel.tone}`}>{checkout.title}</span>
            <h1 className="heading-xl">{viewModel.heading}</h1>
            <p className="muted">{viewModel.summary}</p>
            <p className="meta-line">Следующий шаг: {checkout.next_action}</p>
          </section>
          <PurchaseSummaryCard purchase={checkout} />
          <section className="card stack">
            <div className="button-pair compact">
              <Link href={viewModel.primaryCtaHref} className="ghost-button">
                {viewModel.primaryCtaLabel}
              </Link>
              <Link href="/recovery/request" className="ghost-button">
                Запросить новую recovery-ссылку
              </Link>
            </div>
          </section>
        </main>
      );
    } catch {
      redirect(`/recovery/request?from=checkout-${encodeURIComponent(checkoutSessionId)}`);
    }
  }

  try {
    const checkout = await getCheckoutView(checkoutSessionId);

    return (
      <main className="page-shell stack">
        <section className="hero-card stack">
          <span className="brand-line">Hosted checkout</span>
          <h1 className="heading-xl">Подтвердите оплату у провайдера</h1>
          <p className="muted">
            Здесь имитируется внешний платежный экран. В production статус подтвердится только
            после server-to-server webhook в core, а storefront отдельно зафиксирует факт
            возврата покупателя из checkout.
          </p>
          <div className="price-chip">
            {(checkout.good.price_minor / 100).toFixed(2)} {checkout.good.currency_code}
          </div>
          <div className="stack-tight">
            <strong>{checkout.good.name}</strong>
            <p className="meta-line">
              Заказ {checkout.order_ref} · {checkout.locker.locker_ref} · {checkout.locker.cell_id}
            </p>
          </div>
        </section>
        <section className="card stack">
          <h2 className="heading-lg">Что произойдет дальше</h2>
          <p className="muted">
            После нажатия кнопки storefront отправит callback провайдеру-симулятору, отметит
            return-seen и затем откроет buyer-safe экран со статусом покупки.
          </p>
          <form action="/api/mock-payment" method="post" className="stack">
            <input type="hidden" name="checkout_session_id" value={checkoutSessionId} />
            <input type="hidden" name="public_status_path" value={publicStatusPath} />
            <div className="button-pair">
              <button className="cta-button" type="submit" name="provider_status" value="succeeded">
                Заказ оплачен
              </button>
              <button className="ghost-button" type="submit" name="provider_status" value="cancelled">
                Оплата отменена
              </button>
              <button className="ghost-button" type="submit" name="provider_status" value="failed">
                Оплата не прошла
              </button>
            </div>
          </form>
          <Link href="/recovery/request" className="ghost-button">
            Восстановить покупки по e-mail
          </Link>
        </section>
      </main>
    );
  } catch (error) {
    const storefrontError =
      error instanceof StorefrontCoreError
        ? error
        : {
            title: "Ссылка оплаты недействительна",
            message: "Не удалось открыть checkout по этой ссылке.",
            nextAction: "Вернитесь к QR-коду ячейки и начните покупку заново."
          };
    return (
      <main className="page-shell stack">
        <section className="hero-card stack">
          <span className="brand-line">Unavailable</span>
          <h1 className="heading-xl">{storefrontError.title}</h1>
          <p className="muted">{storefrontError.message}</p>
          <p className="muted">{storefrontError.nextAction}</p>
          <Link href="/recovery/request" className="ghost-button">
            Восстановить покупки
          </Link>
        </section>
      </main>
    );
  }
}
