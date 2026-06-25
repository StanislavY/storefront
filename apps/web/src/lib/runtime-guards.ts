import type {
  BuyerDashboardData,
  CellCard,
  CheckoutPublicData,
  CreatePurchaseData,
  PublicPurchaseData,
  RecoveryConsumeData,
  RecoveryLinkData,
  StorefrontApiError,
  StorefrontEnvelope
} from "@/lib/types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function assertEnvelope<T>(
  value: unknown,
  validateData: (data: unknown) => data is T
): asserts value is StorefrontEnvelope<T> {
  if (!isRecord(value) || value.success !== true || !validateData(value.data)) {
    throw new Error("Storefront API returned an unexpected success payload");
  }
}

export function parseStorefrontError(value: unknown): StorefrontApiError | null {
  if (!isRecord(value) || value.success !== false || !isRecord(value.error)) {
    return null;
  }
  return value as StorefrontApiError;
}

function isCellCard(value: unknown): value is CellCard {
  if (!isRecord(value) || !isRecord(value.good)) {
    return false;
  }
  return (
    typeof value.cell_id === "string" &&
    typeof value.postamat_id === "string" &&
    typeof value.available === "boolean" &&
    typeof value.policy_url === "string" &&
    typeof value.good.id === "string" &&
    typeof value.good.name === "string" &&
    typeof value.good.description_markdown === "string" &&
    typeof value.good.price === "number" &&
    Array.isArray(value.good.images)
  );
}

function isCreatePurchaseData(value: unknown): value is CreatePurchaseData {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.order_ref === "string" &&
    typeof value.reserved_till === "string" &&
    typeof value.checkout_session_id === "string" &&
    typeof value.payment_url === "string" &&
    typeof value.public_status_url === "string" &&
    typeof value.recovery_email_hint === "string" &&
    typeof value.buyer_session_token === "string" &&
    typeof value.status === "string"
  );
}

function isPublicPurchaseData(value: unknown): value is PublicPurchaseData {
  if (!isRecord(value) || !isRecord(value.good) || !isRecord(value.locker) || !isRecord(value.buyer) || !isRecord(value.pickup)) {
    return false;
  }
  return (
    typeof value.order_ref === "string" &&
    typeof value.purchase_status === "string" &&
    typeof value.checkout_session_id === "string" &&
    typeof value.title === "string" &&
    typeof value.message === "string" &&
    typeof value.next_action === "string" &&
    typeof value.good.name === "string" &&
    typeof value.good.price_minor === "number" &&
    typeof value.good.currency_code === "string" &&
    typeof value.locker.locker_ref === "string" &&
    typeof value.locker.cell_id === "string" &&
    typeof value.buyer.email_hint === "string" &&
    typeof value.buyer.has_phone === "boolean" &&
    typeof value.pickup.has_pickup_right === "boolean"
  );
}

function isCheckoutPublicData(value: unknown): value is CheckoutPublicData {
  return isPublicPurchaseData(value) && typeof (value as { checkout_ready?: unknown }).checkout_ready === "boolean";
}

function isBuyerDashboardData(value: unknown): value is BuyerDashboardData {
  if (!isRecord(value)) {
    return false;
  }
  return (
    Array.isArray(value.active_purchases) &&
    value.active_purchases.every(isPublicPurchaseData) &&
    Array.isArray(value.archived_purchases) &&
    value.archived_purchases.every(isPublicPurchaseData) &&
    typeof value.total_purchases === "number"
  );
}

function isRecoveryLinkData(value: unknown): value is RecoveryLinkData {
  return (
    isRecord(value) &&
    typeof value.accepted === "boolean" &&
    typeof value.email_hint === "string"
  );
}

function isRecoveryConsumeData(value: unknown): value is RecoveryConsumeData {
  return (
    isRecord(value) &&
    typeof value.buyer_session_token === "string" &&
    typeof value.expires_at === "string"
  );
}

export function parseCellCardEnvelope(value: unknown): StorefrontEnvelope<CellCard> {
  assertEnvelope(value, isCellCard);
  return value;
}

export function parseCreatePurchaseEnvelope(value: unknown): StorefrontEnvelope<CreatePurchaseData> {
  assertEnvelope(value, isCreatePurchaseData);
  return value;
}

export function parsePublicPurchaseEnvelope(value: unknown): StorefrontEnvelope<PublicPurchaseData> {
  assertEnvelope(value, isPublicPurchaseData);
  return value;
}

export function parseCheckoutEnvelope(value: unknown): StorefrontEnvelope<CheckoutPublicData> {
  assertEnvelope(value, isCheckoutPublicData);
  return value;
}

export function parseBuyerDashboardEnvelope(value: unknown): StorefrontEnvelope<BuyerDashboardData> {
  assertEnvelope(value, isBuyerDashboardData);
  return value;
}

export function parseRecoveryLinkEnvelope(value: unknown): StorefrontEnvelope<RecoveryLinkData> {
  assertEnvelope(value, isRecoveryLinkData);
  return value;
}

export function parseRecoveryConsumeEnvelope(value: unknown): StorefrontEnvelope<RecoveryConsumeData> {
  assertEnvelope(value, isRecoveryConsumeData);
  return value;
}

export function parseRecoveryConsumePayload(value: unknown): RecoveryConsumeData {
  if (isRecoveryConsumeData(value)) {
    return value;
  }
  if (isRecord(value) && value.success === true && isRecoveryConsumeData(value.data)) {
    return value.data;
  }
  throw new Error("Storefront API returned an unexpected recovery consume payload");
}
