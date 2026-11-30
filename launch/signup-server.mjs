import { createServer } from "node:http";
import { isIP } from "node:net";
import { pathToFileURL } from "node:url";
import { signupMessages } from "./signup-messages.js";

const signupPath = "/api/launch-signup";
const allowedResults = new Set(["subscribed", "pending", "received"]);
const limitWindow = 15 * 60 * 1000;

export function createLaunchSignupHandler({ origin, subscribe, trustProxy = false, path = signupPath }) {
  const attempts = new Map();
  let resetAt = 0;

  return async (request, response, next) => {
    if (request.url?.split("?")[0] !== path) {
      if (next) return next();
      response.writeHead(404).end();
      return;
    }

    const send = (status, result) => {
      const html = request.headers.accept?.includes("text/html") && !request.headers.accept?.includes("application/json");
      response.writeHead(status, {
        "Content-Type": html ? "text/html; charset=utf-8" : "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        ...(status === 429 && { "Retry-After": String(Math.ceil(limitWindow / 1000)) }),
      });
      const returnUrl = origin ? "/#launch-updates" : "/launch/#launch-updates";
      response.end(html
        ? `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Launch signup | Exegesis Project</title><main><h1>Launch signup</h1><p>${signupMessages[result]}</p><p><a href="${returnUrl}">Back to the launch page</a></p></main>`
        : JSON.stringify({ result }));
    };

    if (request.method !== "POST") {
      response.setHeader("Allow", "POST");
      return send(405, "invalid");
    }
    const expectedOrigin = origin ?? `http://${request.headers.host}`;
    if (request.headers.origin !== expectedOrigin) return send(403, "invalid");
    const type = request.headers["content-type"]?.split(";")[0].trim();
    if (type !== "application/json" && type !== "application/x-www-form-urlencoded") return send(415, "invalid");
    if (Number(request.headers["content-length"]) > 2048) {
      request.resume();
      return send(413, "invalid");
    }

    const now = Date.now();
    if (now >= resetAt) {
      attempts.clear();
      resetAt = now + limitWindow;
    }
    const forwarded = request.headers["x-real-ip"];
    const ip = trustProxy && typeof forwarded === "string" && isIP(forwarded)
      ? forwarded : request.socket.remoteAddress;
    const count = attempts.get(ip) ?? 0;
    if (count >= 10 || (!attempts.has(ip) && attempts.size >= 10_000)) return send(429, "limited");
    attempts.set(ip, count + 1);

    let email;
    try {
      let body = "";
      for await (const chunk of request.iterator({ destroyOnReturn: false })) {
        body += chunk.toString();
        if (Buffer.byteLength(body) > 2048) {
          request.resume();
          return send(413, "invalid");
        }
      }
      email = type === "application/json" ? JSON.parse(body)?.email : new URLSearchParams(body).get("email");
    } catch {
      return send(400, "invalid");
    }
    email = typeof email === "string" ? email.trim().toLowerCase() : "";
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return send(400, "invalid");

    try {
      const result = await subscribe(email);
      if (!allowedResults.has(result)) return send(502, "retry");
      return send(result === "received" ? 200 : 201, result);
    } catch {
      return send(502, "retry");
    }
  };
}

export function createMailchimpSubscriber({ apiKey, audienceId, optIn = "single", fetcher = fetch }) {
  const region = /-(us\d+)$/.exec(apiKey ?? "")?.[1];
  if (!region || !/^[a-z0-9]+$/i.test(audienceId ?? "") || !["single", "double"].includes(optIn)) {
    throw new Error("Configure the Mailchimp API key, dedicated audience ID, and opt-in mode.");
  }
  return async email => {
    const status = optIn === "double" ? "pending" : "subscribed";
    const response = await fetcher(`https://${region}.api.mailchimp.com/3.0/lists/${audienceId}/members`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`launch:${apiKey}`).toString("base64")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email_address: email, status }),
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    const result = await response.json();
    if (response.ok && result.status === status) return status;
    if (response.status === 400 && ["Member Exists", "Forgotten Email Not Subscribed"].includes(result.title)) return "received";
    return null;
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const origin = process.env.LAUNCH_ORIGIN || "https://exegesisproject.org";
  const subscribe = createMailchimpSubscriber({
    apiKey: process.env.LAUNCH_MAILCHIMP_API_KEY,
    audienceId: process.env.LAUNCH_MAILCHIMP_AUDIENCE_ID,
    optIn: process.env.LAUNCH_OPT_IN,
  });
  const server = createServer({
    requestTimeout: 15000,
    headersTimeout: 10000,
  }, createLaunchSignupHandler({ origin, subscribe, trustProxy: process.env.LAUNCH_TRUST_PROXY === "1" }));
  server.listen(Number(process.env.LAUNCH_PORT || 4176), process.env.LAUNCH_BIND || "127.0.0.1");
}
