import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, it, vi } from 'vitest';

type FetchHandler = (event: {
  request: Pick<Request, 'url' | 'method' | 'destination'> & { headers: Pick<Headers, 'has'> };
  respondWith: (response: Promise<Response>) => void;
}) => void;

function worker(globals: Record<string, unknown> = {}) {
  const handlers: Record<string, FetchHandler> = {};
  const self = {
    location: { hostname: 'app.example', origin: 'https://app.example' },
    addEventListener: (name: string, handler: FetchHandler) => { handlers[name] = handler; },
    clients: { claim: vi.fn() },
  };
  runInNewContext(readFileSync('public/sw.js', 'utf8'), { self, URL, console, importScripts: vi.fn(), firebase: { initializeApp: vi.fn(), messaging: () => ({ onBackgroundMessage: vi.fn() }) }, ...globals });
  return handlers;
}
it.each(['/journal/entries', '/subscriptions/status', '/auth/profile', '/media/private.png?sig=abc', '/uploads/profile.jpg', '/api/other'])('never intercepts private/API response %s', path => {
  const handlers = worker(); const respondWith = vi.fn();
  handlers.fetch({ request: { method: 'GET', url: `https://app.example${path}`, destination: '', headers: { has: () => false } }, respondWith });
  expect(respondWith).not.toHaveBeenCalled();
});

it.each([
  ['/?from=offline', '/'],
  ['/bible-reader', '/app-shell.html'],
])('uses the correct offline HTML for %s', async (path, fallbackPath) => {
  const fallback = new Response('Cached HTML');
  const match = vi.fn().mockResolvedValueOnce(undefined).mockResolvedValueOnce(fallback);
  const handlers = worker({ fetch: vi.fn().mockRejectedValue(new Error('Offline')), caches: { match } });
  const respondWith = vi.fn();
  handlers.fetch({
    request: { method: 'GET', url: `https://app.example${path}`, destination: 'document', headers: { has: () => false } },
    respondWith,
  });
  await expect(respondWith.mock.calls[0][0]).resolves.toBe(fallback);
  expect(match).toHaveBeenLastCalledWith(fallbackPath);
});
it('never caches bearer requests or third-party media', () => {
  const handlers = worker();
  for (const [url, bearer] of [['https://app.example/assets/private.js', true], ['https://other.example/private.png', false]] as const) {
    const respondWith = vi.fn();
    handlers.fetch({ request: { method: 'GET', url, destination: 'script', headers: { has: () => bearer } }, respondWith });
    expect(respondWith).not.toHaveBeenCalled();
  }
});
