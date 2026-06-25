import { coreApiBaseUrl } from "@/lib/config";
import {
  parseBuyerDashboardEnvelope,
  parseCellCardEnvelope,
  parseCheckoutEnvelope,
  parseCreatePurchaseEnvelope,
  parsePublicPurchaseEnvelope,
  parseRecoveryConsumePayload,
  parseRecoveryLinkEnvelope,
  parseStorefrontError
} from "@/lib/runtime-guards";
import type {
  BuyerDashboardData,
  CellCard,
  CheckoutPublicData,
  CreatePurchaseData,
  PublicPurchaseData,
  RecoveryConsumeData,
  RecoveryLinkData
} from "@/lib/types";

export class StorefrontCoreError extends Error {
  readonly code: string;
  readonly title: string;
  readonly nextAction: string;
  readonly statusCode: number;

  constructor(params: {
    code: string;
    title: string;
    message: string;
    nextAction: string;
    statusCode: number;
  }) {
    super(params.message);
    this.code = params.code;
    this.title = params.title;
    this.nextAction = params.nextAction;
    this.statusCode = params.statusCode;
  }
}

async function readResponseJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

async function coreFetch(path: string, init?: RequestInit): Promise<unknown> {
  const response = await fetch(`${coreApiBaseUrl}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {})
    }
  });
  const payload = await readResponseJson(response);
  if (!response.ok) {
    const parsedError = parseStorefrontError(payload);
    if (parsedError) {
      throw new StorefrontCoreError({
        code: parsedError.error.code,
        title: parsedError.error.title,
        message: parsedError.error.message,
        nextAction: parsedError.error.next_action,
        statusCode: response.status
      });
    }
    throw new Error(`Core API request failed with status ${response.status}`);
  }
  return payload;
}

export async function getCellCard(cellId: string, lockerId: string): Promise<CellCard> {
  const query = new URLSearchParams({ locker_id: lockerId });
  const payload = await coreFetch(`/api/v2/storefront/cells/${encodeURIComponent(cellId)}?${query.toString()}`);
  return parseCellCardEnvelope(payload).data;
}

export async function createPurchase(payload: {
  postamat_id: string;
  good_id: string;
  email: string;
  phone?: string;
  policy_accepted: boolean;
}): Promise<CreatePurchaseData> {
  const response = await coreFetch("/api/v2/storefront/purchases", {
    method: "POST",
    body: JSON.stringify(payload)
  });
  return parseCreatePurchaseEnvelope(response).data;
}

export async function getCheckoutView(checkoutSessionId: string): Promise<CheckoutPublicData> {
  const response = await coreFetch(`/api/v2/storefront/checkouts/${encodeURIComponent(checkoutSessionId)}`);
  return parseCheckoutEnvelope(response).data;
}

export async function recordCheckoutReturnSeen(
  checkoutSessionId: string,
  providerName: string
): Promise<void> {
  await coreFetch(
    `/api/v2/storefront/checkouts/${encodeURIComponent(checkoutSessionId)}/return-seen`,
    {
      method: "POST",
      headers: {
        "x-storefront-provider": providerName
      }
    }
  );
}

export async function getPublicPurchase(statusToken: string): Promise<PublicPurchaseData> {
  const response = await coreFetch(`/api/v2/storefront/public/purchases/${encodeURIComponent(statusToken)}`);
  return parsePublicPurchaseEnvelope(response).data;
}

export async function consumeRecoveryLink(magicToken: string): Promise<RecoveryConsumeData> {
  const response = await coreFetch(`/api/v2/storefront/recovery/magic/${encodeURIComponent(magicToken)}`);
  return parseRecoveryConsumePayload(response);
}

export async function getBuyerDashboard(sessionToken: string): Promise<BuyerDashboardData> {
  const response = await coreFetch("/api/v2/storefront/buyer/purchases", {
    headers: {
      "x-buyer-session-token": sessionToken
    }
  });
  return parseBuyerDashboardEnvelope(response).data;
}

export async function requestRecoveryLink(email: string): Promise<RecoveryLinkData> {
  const response = await coreFetch("/api/v2/storefront/recovery/request", {
    method: "POST",
    body: JSON.stringify({ email })
  });
  return parseRecoveryLinkEnvelope(response).data;
}
