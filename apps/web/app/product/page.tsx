import Link from "next/link";

import { getCellCard, StorefrontCoreError } from "@/lib/api";
import { ProductPurchaseForm } from "@/components/product-purchase-form";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function readString(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
}

export default async function ProductPage({
  searchParams
}: {
  searchParams: SearchParams;
}) {
  const resolvedSearchParams = await searchParams;
  const cellId = readString(resolvedSearchParams.cell_id);
  const lockerId = readString(resolvedSearchParams.locker_id);

  if (!cellId || !lockerId) {
    return (
      <main className="page-shell stack">
        <section className="hero-card stack">
          <span className="brand-line">Broken link</span>
          <h1 className="heading-xl">Ссылка на товар неполная</h1>
          <p className="muted">Нужно отсканировать QR-код ячейки заново.</p>
          <Link href="/recovery/request" className="ghost-button">
            Восстановить покупки
          </Link>
        </section>
      </main>
    );
  }

  try {
    const card = await getCellCard(cellId, lockerId);
    return (
      <main className="page-shell stack">
        <section className="hero-card stack">
          <span className="brand-line">Mobile checkout</span>
          <div className="stack">
            <div className="price-chip">{card.good.price.toFixed(2)} ₽</div>
            <h1 className="heading-xl">{card.good.name}</h1>
            <p className="muted">{card.good.description_markdown}</p>
            <p className="muted">
              Постамат {card.postamat_id}, ячейка {card.cell_id}
            </p>
          </div>
        </section>
        <section className="card stack">
          <h2 className="heading-lg">Оформление покупки</h2>
          {card.available ? (
            <ProductPurchaseForm
              postamatId={card.postamat_id}
              goodId={card.good.id}
              policyUrl={card.policy_url}
            />
          ) : (
            <div className="status-note warning">
              <strong>Товар сейчас недоступен.</strong>
              <p>Попробуйте отсканировать другую ячейку или вернитесь позже.</p>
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
            title: "Не удалось открыть товар",
            message: "Сервис временно недоступен.",
            nextAction: "Обновите страницу и попробуйте еще раз."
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
