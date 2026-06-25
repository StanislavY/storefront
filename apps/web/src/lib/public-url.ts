function readForwardedHeader(headers: Headers, name: string): string | null {
  const value = headers.get(name)?.split(",")[0]?.trim();
  return value || null;
}

function isLocalHost(host: string): boolean {
  const hostname = host.split(":")[0]?.trim().toLowerCase();
  return hostname === "127.0.0.1" || hostname === "localhost" || hostname === "0.0.0.0";
}

export function buildPublicRedirectUrl(request: Request, relativePath: string): URL {
  const fallbackUrl = new URL(request.url);
  const forwardedProto = readForwardedHeader(request.headers, "x-forwarded-proto");
  const forwardedHost = readForwardedHeader(request.headers, "x-forwarded-host");
  const hostHeader = readForwardedHeader(request.headers, "host");

  const host = forwardedHost || hostHeader;

  if (!host) {
    return new URL(relativePath, fallbackUrl);
  }

  const fallbackProtocol = fallbackUrl.protocol.replace(/:$/, "") || "http";
  const protocol = isLocalHost(host) ? forwardedProto || fallbackProtocol : "https";

  return new URL(relativePath, `${protocol}://${host}`);
}
