import assert from "node:assert/strict";
import { createServer } from "node:http";
import { test } from "node:test";
import { createLaunchSignupHandler, createMailchimpSubscriber } from "./signup-server.mjs";

test("validates origin and email, handles duplicates and failures, and limits requests", async t => {
  const origin = "https://launch.example";
  const addresses = new Set();
  const server = createServer(createLaunchSignupHandler({
    origin,
    subscribe(email) {
      if (addresses.has(email)) return "received";
      if (email === "fail@example.test") throw new Error("provider unavailable");
      addresses.add(email);
      return "subscribed";
    },
  }));
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}/api/launch-signup`;
  const submit = (email, source = origin) => fetch(url, {
    method: "POST",
    headers: { Origin: source, "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
  assert.equal((await submit("reader@example.test", "https://other.example")).status, 403);
  assert.equal((await submit("no-address")).status, 400);
  assert.equal((await submit("large".repeat(500))).status, 413);
  const created = await submit(" Reader@Example.test ");
  assert.equal(created.status, 201);
  assert.deepEqual(await created.json(), { result: "subscribed" });
  assert.deepEqual(await (await submit("reader@example.test")).json(), { result: "received" });
  assert.equal((await submit("fail@example.test")).status, 502);
  const native = await fetch(url, {
    method: "POST",
    headers: { Origin: origin, Accept: "text/html" },
    body: new URLSearchParams({ email: "native@example.test" }),
  });
  assert.match(await native.text(), /You’re on the list/);
  for (let i = 0; i < 5; i++) await (await submit("reader@example.test")).text();
  assert.equal((await submit("reader@example.test")).status, 429);
});

test("uses create-only Mailchimp requests and never updates a duplicate", async () => {
  const requests = [];
  const subscribe = createMailchimpSubscriber({
    apiKey: "test-only-us2",
    audienceId: "launch123",
    optIn: "double",
    fetcher: async (url, request) => {
      requests.push({ url, method: request.method, body: JSON.parse(request.body) });
      return requests.length === 1
        ? Response.json({ status: "pending" })
        : Response.json({ title: "Member Exists" }, { status: 400 });
    },
  });
  assert.equal(await subscribe("reader@example.test"), "pending");
  assert.equal(await subscribe("reader@example.test"), "received");
  assert.equal(requests.length, 2);
  for (const request of requests) {
    assert.deepEqual(request, {
      url: "https://us2.api.mailchimp.com/3.0/lists/launch123/members",
      method: "POST",
      body: { email_address: "reader@example.test", status: "pending" },
    });
  }
});
