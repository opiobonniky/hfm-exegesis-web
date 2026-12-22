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
it.each(['/journal/entries', '/subscriptions/status', '/auth/profile', '/media/private.png?sig=abc', '/uploads/profile.jpg', '/api/other', '/.well-known/captcha/'])('never intercepts private/API response %s', path => {
  const handlers = worker(); const respondWith = vi.fn();
  handlers.fetch({ request: { method: 'GET', url: `https://app.example${path}`, destination: path.startsWith('/.well-known/') ? 'document' : '', headers: { has: () => false } }, respondWith });
  expect(respondWith).not.toHaveBeenCalled();
});

it.each([
  ['document', 202, false, false],
  ['document', 200, true, false],
  ['script', 200, false, false],
  ['document', 200, false, true],
] as const)('passes through %s HTML (status %i, redirected %s) and caches only normal pages', async (destination, status, redirected, cacheable) => {
  const response = new Response('HTML', { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  Object.defineProperty(response, 'redirected', { value: redirected });
  const put = vi.fn();
  const handlers = worker({ fetch: vi.fn().mockResolvedValue(response), caches: { open: vi.fn().mockResolvedValue({ put }) } });
  const respondWith = vi.fn();
  handlers.fetch({
    request: { method: 'GET', url: 'https://app.example/bible-chapters', destination, headers: { has: () => false } },
    respondWith,
  });
  await expect(respondWith.mock.calls[0][0]).resolves.toBe(response);
  expect(put).toHaveBeenCalledTimes(cacheable ? 1 : 0);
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
