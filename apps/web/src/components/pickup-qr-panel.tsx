import { buildQrCodeSvg, buildSvgDataUrl } from "@/lib/qr-code";

export async function PickupQrPanel({
  payload,
  lockerRef,
  cellId
}: {
  payload: string;
  lockerRef: string;
  cellId: string;
}) {
  const svgMarkup = await buildQrCodeSvg(payload);
  const dataUrl = buildSvgDataUrl(svgMarkup);

  return (
    <section className="qr-panel">
      <div className="stack-tight">
        <span className="badge success">QR для выдачи</span>
        <p className="muted">
          Покажите этот код сканеру постамата {lockerRef}, ячейка {cellId}.
        </p>
      </div>
      <div className="qr-card">
        <img src={dataUrl} alt="QR-код для выдачи товара" className="qr-image" />
      </div>
      <div className="code-panel">
        <div>
          <strong>Текстовый код на случай камеры сбоев:</strong>
        </div>
        <code>{payload}</code>
      </div>
    </section>
  );
}
