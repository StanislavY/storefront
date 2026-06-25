import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function readString(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
}

export default async function HomePage({
  searchParams
}: {
  searchParams: SearchParams;
}) {
  const resolvedSearchParams = await searchParams;
  const cellId = readString(resolvedSearchParams.cell_id);
  const lockerId = readString(resolvedSearchParams.locker_id);
  const purchaseId = readString(resolvedSearchParams.purchase_id);

  if (cellId && lockerId) {
    redirect(`/product?cell_id=${encodeURIComponent(cellId)}&locker_id=${encodeURIComponent(lockerId)}`);
  }

  if (purchaseId) {
    redirect("/recovery/request?from=legacy-purchase-link");
  }

  return (
    <main className="page-shell stack">
      <section className="hero-card stack">
        <span className="brand-line">Storefront</span>
        <h1 className="heading-xl">Покупка начинается с QR-кода ячейки</h1>
        <p className="muted">
          Отсканируйте QR-код постамата с телефона. Мы покажем товар, запустим оплату и сохраним покупки в легком recovery-кабинете.
        </p>
        <div className="button-pair">
          <Link href="/recovery" className="ghost-button">
            Открыть кабинет покупателя
          </Link>
          <Link href="/recovery/request" className="ghost-button">
            Восстановить покупки
          </Link>
        </div>
      </section>
    </main>
  );
}
