function firstHeaderValue(value: string | null): string {
  return (value || "").split(",")[0].trim();
}

export function requestOrigin(request: Request): string {
  const url = new URL(request.url);
  const forwardedHost = firstHeaderValue(
    request.headers.get("x-forwarded-host"),
  );
  const host = forwardedHost || firstHeaderValue(request.headers.get("host"));
  if (!host) return url.origin;

  const forwardedProto = firstHeaderValue(
    request.headers.get("x-forwarded-proto"),
  ).toLowerCase();
  const protocol =
    forwardedProto === "https" || forwardedProto === "http"
      ? forwardedProto
      : url.protocol.replace(/:$/, "");

  try {
    return new URL(`${protocol}://${host}`).origin;
  } catch {
    return url.origin;
  }
}

export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;

  let parsedOrigin: string;
  try {
    parsedOrigin = new URL(origin).origin;
  } catch {
    return false;
  }

  const url = new URL(request.url);
  if (parsedOrigin === url.origin) return true;

  const allowedOrigins = new Set<string>([requestOrigin(request)]);
  const host = firstHeaderValue(request.headers.get("host"));
  const forwardedHost = firstHeaderValue(
    request.headers.get("x-forwarded-host"),
  );
  const protoFromOrigin = new URL(parsedOrigin).protocol.replace(/:$/, "");
  const forwardedProto = firstHeaderValue(
    request.headers.get("x-forwarded-proto"),
  ).toLowerCase();
  const proto =
    forwardedProto === "https" || forwardedProto === "http"
      ? forwardedProto
      : url.protocol.replace(/:$/, "");

  for (const candidateHost of [host, forwardedHost]) {
    if (!candidateHost) continue;
    for (const candidateProto of [proto, protoFromOrigin]) {
      try {
        allowedOrigins.add(new URL(`${candidateProto}://${candidateHost}`).origin);
      } catch {
        // Ignore malformed host headers.
      }
    }
  }

  return allowedOrigins.has(parsedOrigin);
}
