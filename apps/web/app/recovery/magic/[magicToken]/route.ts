import { NextResponse } from "next/server";

import { consumeRecoveryLink, StorefrontCoreError } from "@/lib/api";
import { writeBuyerSessionToken } from "@/lib/cookies";
import { buildPublicRedirectUrl } from "@/lib/public-url";

export async function GET(
  request: Request,
  context: { params: Promise<{ magicToken: string }> }
) {
  const { magicToken } = await context.params;
  try {
    const result = await consumeRecoveryLink(magicToken);
    await writeBuyerSessionToken(result.buyer_session_token, result.expires_at);
    return NextResponse.redirect(buildPublicRedirectUrl(request, "/recovery"));
  } catch (error) {
    const message =
      error instanceof StorefrontCoreError
        ? encodeURIComponent(error.message)
        : encodeURIComponent("Не удалось открыть recovery-кабинет.");
    return NextResponse.redirect(
      buildPublicRedirectUrl(request, `/recovery/request?from=magic-link&error=${message}`)
    );
  }
}
