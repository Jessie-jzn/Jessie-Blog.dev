import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { createIndexNowPayload, submitIndexNow } from "../../scripts/indexnow.ts";

test("submits each changed URL once for the canonical host", () => {
  const payload = createIndexNowPayload(["/about/", "https://www.jessieonroad.com/about/", "/old-post/"]);
  assert.equal(payload.host, "www.jessieonroad.com");
  assert.deepEqual(payload.urlList, [
    "https://www.jessieonroad.com/about/",
    "https://www.jessieonroad.com/old-post/",
  ]);
  assert.equal(readFileSync(`public/${payload.key}.txt`, "utf8").trim(), payload.key);
  assert.equal(payload.keyLocation, `https://www.jessieonroad.com/${payload.key}.txt`);
});

test("rejects other hosts, noncanonical URLs, and empty input", () => {
  for (const url of ["//other.example/article/", "https://jessieonroad.com/post/", "/post/?source=1", "/post/#id"]) {
    assert.throws(() => createIndexNowPayload([url]), /canonical/);
  }
  assert.throws(() => createIndexNowPayload([]), /at least one/);
});

test("checks the live key first and accepts pending verification responses", async () => {
  const payload = createIndexNowPayload(["/projects/"]);
  const urls: string[] = [];
  const mockFetch: typeof fetch = async (url, options) => {
    urls.push(String(url));
    if (urls.length === 1) return new Response(payload.key);
    assert.equal(options?.method, "POST");
    assert.deepEqual(JSON.parse(String(options?.body)), payload);
    return new Response(null, { status: 202 });
  };
  assert.equal(await submitIndexNow(payload, mockFetch), 202);
  assert.deepEqual(urls, [payload.keyLocation, "https://api.indexnow.org/indexnow"]);
});

test("does not submit a batch if the public key file is wrong", async () => {
  const payload = createIndexNowPayload(["/projects/"]);
  let requests = 0;
  const mockFetch: typeof fetch = async () => {
    requests += 1;
    return new Response("Wrong key");
  };
  await assert.rejects(submitIndexNow(payload, mockFetch), /key file/);
  assert.equal(requests, 1);
});
