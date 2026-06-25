import { createHmac, randomUUID } from "node:crypto";

import { coreApiBaseUrl, providerWebhookSecret } from "@/lib/config";

export async function submitMockProviderWebhook(params: {
  checkoutSessionId: string;
  providerStatus: "succeeded" | "cancelled" | "failed";
}): Promise<void> {
  const payload = {
    checkout_session_id: params.checkoutSessionId,
    provider_status: params.providerStatus,
    provider_event_id: `evt_${randomUUID().replaceAll("-", "")}`
  };
  const rawBody = JSON.stringify(payload);
  const signature = `sha256=${createHmac("sha256", providerWebhookSecret).update(rawBody).digest("hex")}`;
  const response = await fetch(`${coreApiBaseUrl}/api/v2/payments/provider-webhooks/sim-provider`, {
    method: "POST",
    cache: "no-store",
    headers: {
      "content-type": "application/json",
      "x-postamat-provider-signature": signature
    },
    body: rawBody
  });
  if (!response.ok) {
    throw new Error(`Provider webhook failed with status ${response.status}`);
  }
}
