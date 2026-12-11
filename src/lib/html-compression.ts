/**
 * Gzip server-rendered pages when the browser accepts it. Static JS/CSS are
 * precompressed by Nitro (compressPublicAssets); this covers the HTML itself,
 * which the Node server otherwise sends uncompressed.
 */
const COMPRESSIBLE_TYPES = /^(text\/html|application\/xml|text\/xml)\b/i;

export function acceptsGzip(acceptEncoding: string | null) {
  if (!acceptEncoding) return false;
  return acceptEncoding.split(",").some((part) => {
    const [coding, ...params] = part.trim().toLowerCase().split(";");
    if (coding !== "gzip" && coding !== "*") return false;
    const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
    return !q || Number(q.slice(2)) > 0;
  });
}

export function shouldCompressResponse(request: Request, response: Response) {
  if (request.method !== "GET") return false;
  if (!response.body || response.status !== 200) return false;
  if (response.headers.has("content-encoding")) return false;
  if (!COMPRESSIBLE_TYPES.test(response.headers.get("content-type") ?? "")) return false;
  if (typeof CompressionStream === "undefined") return false;
  return acceptsGzip(request.headers.get("accept-encoding"));
}

/** Returns a gzip-encoded copy of the response, or the response unchanged. */
export function compressResponse(request: Request, response: Response) {
  if (!shouldCompressResponse(request, response)) return response;
  const headers = new Headers(response.headers);
  headers.set("content-encoding", "gzip");
  headers.delete("content-length");
  const vary = headers.get("vary");
  if (!vary) headers.set("vary", "Accept-Encoding");
  else if (!/accept-encoding/i.test(vary)) headers.set("vary", `${vary}, Accept-Encoding`);
  return new Response(response.body!.pipeThrough(new CompressionStream("gzip")), {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
