import Link from "next/link";
import { redirect } from "next/navigation";

import { getBuyerDashboard, StorefrontCoreError } from "@/lib/api";
import { readBuyerSessionToken } from "@/lib/cookies";
import { PurchaseSummaryCard } from "@/components/purchase-summary-card";

export const dynamic = "force-dynamic";

export default async function RecoveryDashboardPage() {
  const buyerSessionToken = await readBuyerSessionToken();
  if (!buyerSessionToken) {
    redirect("/recovery/request");
  }

  try {
    const dashboard = await getBuyerDashboard(buyerSessionToken);
    return (
      <main className="page-shell stack">
        <section className="hero-card stack">
          <span className="brand-line">Recovery cabinet</span>
          <h1 className="heading-xl">Ваши покупки и права выдачи</h1>
          <p className="muted">
            Здесь собраны все активные и завершенные покупки, связанные с вашим e-mail.
          </p>
          <div className="status-note neutral">
            <strong>Всего покупок:</strong>
            <p>{dashboard.total_purchases}</p>
          </div>
        </section>

        <section className="card stack">
          <div className="row-between">
            <h2 className="heading-lg">Активные покупки</h2>
            <Link href="/recovery/request" className="ghost-button compact-inline">
              Новая recovery-ссылка
            </Link>
          </div>
          {dashboard.active_purchases.length ? (
            <div className="split-list">
              {await Promise.all(
                dashboard.active_purchases.map(async (purchase) => (
                  <PurchaseSummaryCard
                    key={`${purchase.order_ref}-${purchase.checkout_session_id}`}
                    purchase={purchase}
                    showDashboardLinks={false}
                  />
                ))
              )}
            </div>
          ) : (
            <div className="empty-note">
              Сейчас нет активных покупок. После следующей оплаты они появятся здесь автоматически.
            </div>
          )}
        </section>

        <section className="card stack">
          <h2 className="heading-lg">Архив</h2>
          {dashboard.archived_purchases.length ? (
            <div className="split-list">
              {await Promise.all(
                dashboard.archived_purchases.map(async (purchase) => (
                  <PurchaseSummaryCard
                    key={`${purchase.order_ref}-${purchase.checkout_session_id}`}
                    purchase={purchase}
                    showDashboardLinks={false}
                  />
                ))
              )}
            </div>
          ) : (
            <div className="empty-note">
              Архив пока пуст. Завершенные или отмененные покупки появятся здесь позже.
            </div>
          )}
        </section>
      </main>
    );
  } catch (error) {
    const storefrontError =
      error instanceof StorefrontCoreError
        ? error
        : {
            title: "Кабинет восстановления недоступен",
            message: "Не удалось загрузить покупки по текущей ссылке.",
            nextAction: "Запросите новую recovery-ссылку."
          };
    return (
      <main className="page-shell stack">
        <section className="hero-card stack">
          <span className="brand-line">Recovery</span>
          <h1 className="heading-xl">{storefrontError.title}</h1>
          <p className="muted">{storefrontError.message}</p>
          <p className="muted">{storefrontError.nextAction}</p>
          <div className="button-pair compact">
            <Link href="/recovery/request" className="cta-button">
              Запросить новую ссылку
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
