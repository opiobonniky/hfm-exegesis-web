import { expect, it } from 'vitest';
import { postLoginPath, postLoginState } from './postLoginPath';

it('continues plan choices on the protected My Plan page', () => {
  expect(postLoginPath(new URLSearchParams({ next: 'plans' }))).toBe('/sower');
});

it('preserves a validated annual plan selection through sign-in', () => {
  expect(postLoginPath(new URLSearchParams({ next: 'plans', billing: 'year', plan: 'family' })))
    .toBe('/sower');
  expect(postLoginState(new URLSearchParams({ billing: 'year', plan: 'family' })))
    .toEqual({ billing: 'year', plan: 'family' });
  expect(postLoginPath(new URLSearchParams({ next: 'plans', billing: 'week', plan: 'https://outside.example' })))
    .toBe('/sower');
});

it('validates router selection state without exposing it in the destination URL', () => {
  expect(postLoginState(new URLSearchParams(), { billing: 'year', plan: 'family' }))
    .toEqual({ billing: 'year', plan: 'family' });
  expect(postLoginState(new URLSearchParams(), { billing: 'week', plan: 'https://outside.example' }))
    .toEqual({});
});

it('keeps a plan invitation when returning to My Plan', () => {
  expect(postLoginPath(new URLSearchParams({ next: 'plans', invite: 'seat 1' }))).toBe('/sower?invite=seat%201');
});

it('uses the landing page for an ordinary sign-in', () => {
  expect(postLoginPath(new URLSearchParams())).toBe('/');
  expect(postLoginPath(new URLSearchParams({ next: 'support' }))).toBe('/');
});
