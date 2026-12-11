import { gunzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";

import { acceptsGzip, compressResponse } from "./html-compression";

const html = "<!doctype html><html><body>" + "hello ".repeat(200) + "</body></html>";

function page(type = "text/html; charset=utf-8", init: ResponseInit = {}) {
  return new Response(html, { status: 200, headers: { "content-type": type }, ...init });
}

describe("html compression", () => {
  it("parses Accept-Encoding", () => {
    expect(acceptsGzip("gzip, deflate, br")).toBe(true);
    expect(acceptsGzip("br;q=1.0, gzip;q=0.8")).toBe(true);
    expect(acceptsGzip("gzip;q=0")).toBe(false);
    expect(acceptsGzip("br")).toBe(false);
    expect(acceptsGzip(null)).toBe(false);
  });

  it("gzips HTML for browsers that accept it", async () => {
    const request = new Request("http://x/", { headers: { "accept-encoding": "gzip, br" } });
    const response = compressResponse(request, page());
    expect(response.headers.get("content-encoding")).toBe("gzip");
    expect(response.headers.get("vary")).toBe("Accept-Encoding");
    const body = Buffer.from(await response.arrayBuffer());
    expect(body.length).toBeLessThan(html.length);
    expect(gunzipSync(body).toString()).toBe(html);
  });

  it("leaves other responses alone", () => {
    const gz = { headers: { "accept-encoding": "gzip" } };
    const plain = page();
    expect(compressResponse(new Request("http://x/"), plain)).toBe(plain);
    const json = page("application/json");
    expect(compressResponse(new Request("http://x/", gz), json)).toBe(json);
    const redirect = new Response(null, { status: 302, headers: { location: "/" } });
    expect(compressResponse(new Request("http://x/", gz), redirect)).toBe(redirect);
    const head = page();
    expect(compressResponse(new Request("http://x/", { ...gz, method: "HEAD" }), head)).toBe(head);
  });
});
