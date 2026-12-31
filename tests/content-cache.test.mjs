import test from "node:test";
import assert from "node:assert/strict";
import { createContentCache } from "../src/lib/contentCache.ts";

function nextUpdate(cache) {
  return new Promise(resolve => {
    const unsubscribe = cache.subscribe(() => {
      unsubscribe();
      resolve(cache.getSnapshot());
    });
  });
}

test("navigation shares requests and revalidates after one minute without blanking the page", async t => {
  const clock = t.mock.method(Date, "now", () => 1000);
  const request = t.mock.method(globalThis, "fetch", async () => Response.json(["first"]));
  const cache = createContentCache("events");
  const first = nextUpdate(cache);
  const second = nextUpdate(cache);
  assert.equal(cache.getSnapshot().loading, true);
  assert.equal(await first, await second);
  cache.subscribe(() => {})();
  assert.equal(request.mock.callCount(), 1);

  clock.mock.mockImplementation(() => 61000);
  request.mock.mockImplementation(async () => Response.json(["second"]));
  const updated = nextUpdate(cache);
  assert.equal(cache.getSnapshot().loading, false);
  assert.deepEqual(cache.getSnapshot().data, ["first"]);
  assert.deepEqual((await updated).data, ["second"]);
  assert.equal(request.mock.callCount(), 2);
});

test("a failed first request can retry, and later failures preserve even an empty result", async t => {
  const request = t.mock.method(globalThis, "fetch", async () => Response.error());
  const cache = createContentCache("topics");
  assert.equal((await nextUpdate(cache)).error, true);
  request.mock.mockImplementationOnce(async () => Response.json([], {
    headers: { "x-content-source": "stale-cache" },
  }));
  const retry = cache.retry();
  assert.equal(cache.getSnapshot().loading, true);
  await retry;
  assert.equal(cache.getSnapshot().stale, true);
  const saved = cache.getSnapshot().data;
  const fallback = await nextUpdate(cache);
  assert.equal(fallback.data, saved);
  assert.equal(fallback.stale, true);
  assert.equal(fallback.error, false);
  assert.equal(fallback.loading, false);
});
