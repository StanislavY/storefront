import { NextResponse } from "next/server";

import { recordCheckoutReturnSeen } from "@/lib/api";
import { submitMockProviderWebhook } from "@/lib/mock-payment";
import { buildPublicRedirectUrl } from "@/lib/public-url";

function safeRelativePath(value: string | null): string {
  if (!value || !value.startsWith("/")) {
    return "/recovery/request?from=mock-payment";
  }
  return value;
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const checkoutSessionId = String(formData.get("checkout_session_id") ?? "").trim();
  const providerStatus = String(formData.get("provider_status") ?? "").trim();
  const publicStatusPath = safeRelativePath(
    String(formData.get("public_status_path") ?? "").trim() || null
  );

  if (!checkoutSessionId) {
    return NextResponse.redirect(
      buildPublicRedirectUrl(request, "/recovery/request?from=mock-payment-missing-checkout")
    );
  }
  if (!["succeeded", "cancelled", "failed"].includes(providerStatus)) {
    return NextResponse.redirect(
      buildPublicRedirectUrl(request, "/recovery/request?from=mock-payment-invalid-status")
    );
  }

  await submitMockProviderWebhook({
    checkoutSessionId,
    providerStatus: providerStatus as "succeeded" | "cancelled" | "failed"
  });
  await recordCheckoutReturnSeen(checkoutSessionId, "sim-provider");

  return NextResponse.redirect(buildPublicRedirectUrl(request, publicStatusPath));
}
