"use client";

import { useActionState } from "react";

import { startPurchaseAction } from "@/lib/server-actions";

type ProductFormState = {
  error?: {
    title: string;
    message: string;
    nextAction: string;
  };
};

export function ProductPurchaseForm(props: {
  postamatId: string;
  goodId: string;
  policyUrl: string;
}) {
  const [state, formAction, pending] = useActionState<ProductFormState, FormData>(
    startPurchaseAction,
    {}
  );

  return (
    <form className="stack" action={formAction}>
      <input type="hidden" name="postamat_id" value={props.postamatId} />
      <input type="hidden" name="good_id" value={props.goodId} />
      <div className="field-grid">
        <label>
          E-mail для покупки и восстановления
          <input className="input" type="email" name="email" required autoComplete="email" />
        </label>
        <label>
          Телефон для связи, если захотите
          <input className="input" type="tel" name="phone" autoComplete="tel" />
        </label>
      </div>
      <label className="checkbox-row">
        <input type="checkbox" name="policy_accepted" required />
        <span>
          Я принимаю <a href={props.policyUrl}>политику обработки данных</a> и понимаю, что оплата подтверждается только после ответа провайдера.
        </span>
      </label>
      {state.error ? (
        <div className="status-note danger">
          <strong>{state.error.title}</strong>
          <p>{state.error.message}</p>
          <p>{state.error.nextAction}</p>
        </div>
      ) : null}
      <div className="cta-row">
        <button className="cta-button" type="submit" disabled={pending}>
          {pending ? "Создаем checkout..." : "Перейти к оплате"}
        </button>
      </div>
    </form>
  );
}
