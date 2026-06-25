export function RecoveryLinkResult({
  emailHint
}: {
  emailHint: string;
}) {
  return (
    <div className="status-note success">
      <strong>Запрос принят.</strong>
      <p>
        Мы связали кабинет с адресом <strong>{emailHint}</strong>.
      </p>
      <p>
        Если по этому адресу есть покупки, ссылка восстановления придет на e-mail. По соображениям
        безопасности мы не показываем magic-link прямо в браузере.
      </p>
    </div>
  );
}
