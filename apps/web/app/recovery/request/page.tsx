import Link from "next/link";

import { RecoveryRequestForm } from "@/components/recovery-request-form";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function readString(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
}

export default async function RecoveryRequestPage({
  searchParams
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const from = readString(params.from);
  const errorMessage = readString(params.error);

  return (
    <main className="page-shell stack">
      <section className="hero-card stack">
        <span className="brand-line">Recovery link</span>
        <h1 className="heading-xl">Восстановить покупки по e-mail</h1>
        <p className="muted">
          Мы создаем легкий кабинет без пароля и связываем его только с вашим e-mail. После оплаты
          вы сможете вернуться к QR и статусам всех активных покупок.
        </p>
        <p className="muted">
          По соображениям безопасности magic-link не показывается прямо на странице: если покупки
          найдутся, ссылка придет на ваш e-mail.
        </p>
        {from ? (
          <div className="status-note neutral">
            <strong>Контекст восстановления:</strong>
            <p>{from}</p>
          </div>
        ) : null}
        {errorMessage ? (
          <div className="status-note warning">
            <strong>Предыдущая ссылка не сработала.</strong>
            <p>{errorMessage}</p>
          </div>
        ) : null}
      </section>
      <section className="card stack">
        <h2 className="heading-lg">Запросить magic-link</h2>
        <RecoveryRequestForm />
        <Link href="/" className="ghost-button">
          На стартовую страницу
        </Link>
      </section>
    </main>
  );
}
