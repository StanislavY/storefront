export const coreApiBaseUrl =
  process.env.CORE_API_BASE_URL?.trim() ||
  process.env.NEXT_PUBLIC_CORE_API_BASE_URL?.trim() ||
  "http://127.0.0.1:8080";

export const storefrontBaseUrl =
  process.env.NEXT_PUBLIC_STOREFRONT_BASE_URL?.trim() || "http://127.0.0.1:3200";

export const providerWebhookSecret =
  process.env.STOREFRONT_PROVIDER_WEBHOOK_SECRET?.trim() ||
  "development-storefront-webhook-secret";

export const buyerSessionCookieName = "postamat-buyer-session";
export const checkoutContextCookieName = "postamat-checkout-context";
