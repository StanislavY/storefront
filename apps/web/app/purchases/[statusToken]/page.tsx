import Link from "next/link";

import { StatusRefresh } from "@/components/status-refresh";
import { PurchaseSummaryCard } from "@/components/purchase-summary-card";
import { getPublicPurchase, StorefrontCoreError } from "@/lib/api";
import { buildPurchaseScreenViewModel } from "@/lib/view-models";

export const dynamic = "force-dynamic";

export default async function PublicPurchasePage({
  params
}: {
  params: Promise<{ statusToken: string }>;
}) {
  const { statusToken } = await params;

  try {
    const purchase = await getPublicPurchase(statusToken);
    const viewModel = buildPurchaseScreenViewModel(purchase);

    return (
      <main className="page-shell stack">
        <StatusRefresh
          enabled={viewModel.shouldAutoRefresh}
          pollAfterSec={purchase.poll_after_sec ?? undefined}
          maxRefreshes={8}
        />
        <section className="hero-card stack">
          <span className={`badge ${viewModel.tone}`}>{purchase.title}</span>
          <h1 className="heading-xl">{viewModel.heading}</h1>
          <p className="muted">{viewModel.summary}</p>
          <p className="meta-line">Следующий шаг: {purchase.next_action}</p>
        </section>
        <PurchaseSummaryCard purchase={purchase} />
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
  } catch (error) {
    const storefrontError =
      error instanceof StorefrontCoreError
        ? error
        : {
            title: "Покупка не найдена",
            message: "Не удалось открыть покупку по этой ссылке.",
            nextAction: "Запросите новую recovery-ссылку или начните покупку заново."
          };
    return (
      <main className="page-shell stack">
        <section className="hero-card stack">
          <span className="brand-line">Purchase status</span>
          <h1 className="heading-xl">{storefrontError.title}</h1>
          <p className="muted">{storefrontError.message}</p>
          <p className="muted">{storefrontError.nextAction}</p>
          <div className="button-pair compact">
            <Link href="/recovery/request" className="ghost-button">
              Восстановить покупки
            </Link>
            <Link href="/" className="ghost-button">
              На стартовую страницу
            </Link>
          </div>
        </section>
      </main>
    );
  }
}
