"use client";

import { useActionState } from "react";

import { requestRecoveryLinkAction } from "@/lib/server-actions";
import { RecoveryLinkResult } from "@/components/recovery-link-result";

type RecoveryRequestState = {
  success?: {
    emailHint: string;
  };
  error?: {
    title: string;
    message: string;
    nextAction: string;
  };
};

export function RecoveryRequestForm() {
  const [state, formAction, pending] = useActionState<RecoveryRequestState, FormData>(
    requestRecoveryLinkAction,
    {}
  );

  return (
    <form className="stack" action={formAction}>
      <label className="field-block">
        E-mail, который использовался при покупке
        <input className="input" type="email" name="email" required autoComplete="email" />
      </label>
      {state.success ? (
        <RecoveryLinkResult
          emailHint={state.success.emailHint}
        />
      ) : null}
      {state.error ? (
        <div className="status-note danger">
          <strong>{state.error.title}</strong>
          <p>{state.error.message}</p>
          <p>{state.error.nextAction}</p>
        </div>
      ) : null}
      <div className="cta-row">
        <button className="cta-button" type="submit" disabled={pending}>
          {pending ? "Готовим ссылку..." : "Получить recovery-ссылку"}
        </button>
      </div>
    </form>
  );
}
