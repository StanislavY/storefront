"use server";

import { redirect } from "next/navigation";

import { createPurchase, requestRecoveryLink, StorefrontCoreError } from "@/lib/api";
import { writeBuyerSessionToken, writeCheckoutContext } from "@/lib/cookies";

type ProductFormState = {
  error?: {
    title: string;
    message: string;
    nextAction: string;
  };
};

export async function startPurchaseAction(
  _previousState: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  const postamatId = String(formData.get("postamat_id") ?? "");
  const goodId = String(formData.get("good_id") ?? "");
  const email = String(formData.get("email") ?? "");
  const phone = String(formData.get("phone") ?? "");
  const policyAccepted = formData.get("policy_accepted") === "on";

  try {
    const result = await createPurchase({
      postamat_id: postamatId,
      good_id: goodId,
      email,
      phone: phone || undefined,
      policy_accepted: policyAccepted
    });
    await writeBuyerSessionToken(result.buyer_session_token);
    await writeCheckoutContext({
      publicStatusUrl: result.public_status_url
    });
    redirect(result.payment_url);
  } catch (error) {
    if (error instanceof StorefrontCoreError) {
      return {
        error: {
          title: error.title,
          message: error.message,
          nextAction: error.nextAction
        }
      };
    }
    return {
      error: {
        title: "Не удалось создать покупку",
        message: "Сервис временно недоступен.",
        nextAction: "Обновите страницу и попробуйте еще раз."
      }
    };
  }
}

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

export async function requestRecoveryLinkAction(
  _previousState: RecoveryRequestState,
  formData: FormData
): Promise<RecoveryRequestState> {
  const email = String(formData.get("email") ?? "");
  try {
    const result = await requestRecoveryLink(email);
    return {
      success: {
        emailHint: result.email_hint
      }
    };
  } catch (error) {
    if (error instanceof StorefrontCoreError) {
      return {
        error: {
          title: error.title,
          message: error.message,
          nextAction: error.nextAction
        }
      };
    }
    return {
      error: {
        title: "Не удалось запросить recovery-ссылку",
        message: "Сервис временно недоступен.",
        nextAction: "Попробуйте еще раз через минуту."
      }
    };
  }
}
