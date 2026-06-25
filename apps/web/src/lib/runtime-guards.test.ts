import { describe, expect, it } from "vitest";

import { parseRecoveryConsumePayload } from "./runtime-guards";

describe("parseRecoveryConsumePayload", () => {
  it("accepts flat recovery payload from core", () => {
    const payload = parseRecoveryConsumePayload({
      buyer_session_token: "token-1",
      expires_at: "2026-05-09T09:00:00Z"
    });

    expect(payload.buyer_session_token).toBe("token-1");
    expect(payload.expires_at).toBe("2026-05-09T09:00:00Z");
  });

  it("accepts envelope recovery payload", () => {
    const payload = parseRecoveryConsumePayload({
      success: true,
      data: {
        buyer_session_token: "token-2",
        expires_at: "2026-05-09T10:00:00Z"
      },
      meta: {
        request_id: "req-1",
        timestamp: "2026-05-02T09:00:00Z"
      }
    });

    expect(payload.buyer_session_token).toBe("token-2");
    expect(payload.expires_at).toBe("2026-05-09T10:00:00Z");
  });

  it("throws on invalid payload", () => {
    expect(() => parseRecoveryConsumePayload({ success: true, data: {} })).toThrow(
      "unexpected recovery consume payload"
    );
  });
});
