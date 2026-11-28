import test from "node:test";
import assert from "node:assert/strict";
import { isSameOriginRequest, requestOrigin } from "./origin";

test("isSameOriginRequest accepts matching localhost origin when server binds 0.0.0.0", () => {
  const req = new Request("http://0.0.0.0:3000/api/cart", {
    method: "PUT",
    headers: {
      host: "localhost:3000",
      origin: "http://localhost:3000",
    },
  });
  assert.equal(isSameOriginRequest(req), true);
  assert.equal(requestOrigin(req), "http://localhost:3000");
});

test("isSameOriginRequest accepts forwarded HTTPS reverse proxy origin", () => {
  const req = new Request("http://0.0.0.0:3000/api/orders", {
    method: "POST",
    headers: {
      host: "0.0.0.0:3000",
      "x-forwarded-host": "ais-dev-example.run.app",
      "x-forwarded-proto": "https",
      origin: "https://ais-dev-example.run.app",
    },
  });
  assert.equal(isSameOriginRequest(req), true);
  assert.equal(requestOrigin(req), "https://ais-dev-example.run.app");
});

test("isSameOriginRequest rejects unrelated or cross-site origins", () => {
  const unrelated = new Request("http://0.0.0.0:3000/api/orders", {
    method: "POST",
    headers: {
      host: "localhost:3000",
      origin: "https://evil.example.com",
    },
  });
  assert.equal(isSameOriginRequest(unrelated), false);

  const crossSite = new Request("http://0.0.0.0:3000/api/orders", {
    method: "POST",
    headers: {
      host: "localhost:3000",
      origin: "http://localhost:3000",
      "sec-fetch-site": "cross-site",
    },
  });
  assert.equal(isSameOriginRequest(crossSite), false);
});
