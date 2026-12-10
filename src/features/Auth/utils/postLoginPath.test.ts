import { expect, it } from 'vitest';
import { postLoginPath } from './postLoginPath';

it('continues plan choices on the protected My Plan page', () => {
  expect(postLoginPath(new URLSearchParams({ next: 'plans' }))).toBe('/sower');
});

it('keeps a plan invitation when returning to My Plan', () => {
  expect(postLoginPath(new URLSearchParams({ next: 'plans', invite: 'seat 1' }))).toBe('/sower?invite=seat%201');
});

it('uses the landing page for an ordinary sign-in', () => {
  expect(postLoginPath(new URLSearchParams())).toBe('/');
  expect(postLoginPath(new URLSearchParams({ next: 'support' }))).toBe('/');
});
