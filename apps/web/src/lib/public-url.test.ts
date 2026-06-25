import { describe, expect, it } from "vitest";

import { buildPublicRedirectUrl } from "./public-url";

describe("buildPublicRedirectUrl", () => {
  it("prefers forwarded host and proto for public redirects", () => {
    const request = new Request("http://0.0.0.0:3200/api/mock-payment", {
      headers: {
        "x-forwarded-host": "storefront.example",
        "x-forwarded-proto": "https",
        host: "0.0.0.0:3200"
      }
    });

    expect(buildPublicRedirectUrl(request, "/purchases/token-1").toString()).toBe(
      "https://storefront.example/purchases/token-1"
    );
  });

  it("falls back to host header when forwarded headers are absent", () => {
    const request = new Request("http://0.0.0.0:3200/api/mock-payment", {
      headers: {
        host: "127.0.0.1:3200"
      }
    });

    expect(buildPublicRedirectUrl(request, "/recovery/request?from=checkout-1").toString()).toBe(
      "http://127.0.0.1:3200/recovery/request?from=checkout-1"
    );
  });

  it("forces https for public host when forwarded proto is absent", () => {
    const request = new Request("http://0.0.0.0:3200/recovery/magic/token-1", {
      headers: {
        host: "storefront.postamat.example"
      }
    });

    expect(buildPublicRedirectUrl(request, "/recovery").toString()).toBe(
      "https://storefront.postamat.example/recovery"
    );
  });

  it("keeps https for public host even when forwarded proto is http", () => {
    const request = new Request("http://0.0.0.0:3200/recovery/magic/token-2", {
      headers: {
        host: "storefront.postamat.example",
        "x-forwarded-proto": "http"
      }
    });

    expect(buildPublicRedirectUrl(request, "/recovery").toString()).toBe(
      "https://storefront.postamat.example/recovery"
    );
  });
});
