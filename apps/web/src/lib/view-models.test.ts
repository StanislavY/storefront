import { describe, expect, it } from "vitest";

import { buildPurchaseScreenViewModel, toRelativeStorefrontPath } from "./view-models";

describe("buildPurchaseScreenViewModel", () => {
  it("shows QR for paid purchase", () => {
    const result = buildPurchaseScreenViewModel({
      order_ref: "PMT-1",
      purchase_status: "paid",
      checkout_session_id: "chk_1",
      title: "",
      message: "",
      next_action: "",
      good: { name: "Сникерс", price_minor: 19900, currency_code: "RUB" },
      locker: { locker_ref: "LOCKER-01", cell_id: "C01" },
      buyer: { email_hint: "bu***@example.com", has_phone: false },
      pickup: { has_pickup_right: true, pickup_state: "issued", pickup_code: "QR-1", qr_payload: "QR-1" }
    });

    expect(result.showQr).toBe(true);
    expect(result.tone).toBe("success");
  });

  it("keeps pending purchase in auto-refresh mode", () => {
    const result = buildPurchaseScreenViewModel({
      order_ref: "PMT-1",
      purchase_status: "pending",
      checkout_session_id: "chk_1",
      title: "",
      message: "",
      next_action: "",
      good: { name: "Сникерс", price_minor: 19900, currency_code: "RUB" },
      locker: { locker_ref: "LOCKER-01", cell_id: "C01" },
      buyer: { email_hint: "bu***@example.com", has_phone: false },
      pickup: { has_pickup_right: false }
    });

    expect(result.shouldAutoRefresh).toBe(true);
    expect(result.showQr).toBe(false);
  });
});

describe("toRelativeStorefrontPath", () => {
  it("extracts relative path from absolute url", () => {
    expect(toRelativeStorefrontPath("https://storefront.example/purchases/token-1")).toBe("/purchases/token-1");
  });
});
