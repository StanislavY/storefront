import { cookies } from "next/headers";

import { buyerSessionCookieName, checkoutContextCookieName } from "@/lib/config";

export type CheckoutContext = {
  publicStatusUrl?: string;
};

export async function readBuyerSessionToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(buyerSessionCookieName)?.value?.trim() || null;
}

export async function writeBuyerSessionToken(
  token: string,
  expiresAt?: string
): Promise<void> {
  const cookieStore = await cookies();
  const expires = expiresAt ? new Date(expiresAt) : undefined;
  cookieStore.set(buyerSessionCookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires:
      expires && Number.isNaN(expires.getTime()) === false ? expires : undefined
  });
}

export async function readCheckoutContext(): Promise<CheckoutContext | null> {
  const cookieStore = await cookies();
  const rawValue = cookieStore.get(checkoutContextCookieName)?.value;
  if (!rawValue) {
    return null;
  }
  try {
    const parsed = JSON.parse(rawValue) as CheckoutContext;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export async function writeCheckoutContext(context: CheckoutContext): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(checkoutContextCookieName, JSON.stringify(context), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/"
  });
}
