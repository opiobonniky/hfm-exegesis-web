import { expect, it } from 'vitest';
import { monthlyFor, seatPricing } from './seatPricing';

it('keeps the base price when no extra seats are purchased', () => {
  expect(seatPricing({ price: 2900, includedMembers: 5, extraPrice: 499, limit: 5, memberCount: 3 }))
    .toEqual({ currentExtra: 0, reservedSeats: 4, minExtra: 0, openSeats: 1, currentMonthly: 2900 });
});

it('prices purchased extra seats and their monthly delta', () => {
  const current = seatPricing({ price: 2900, includedMembers: 5, extraPrice: 499, limit: 7, memberCount: 6 });
  expect(current).toMatchObject({ currentExtra: 2, reservedSeats: 7, minExtra: 2, openSeats: 0, currentMonthly: 3898 });
  expect(monthlyFor(2900, 499, 3)).toBe(4397);
  expect(monthlyFor(2900, 499, 3) - current.currentMonthly).toBe(499);
});

it('never reports a negative seat count for a plan without seats', () => {
  expect(seatPricing({ price: 1000, includedMembers: 1, limit: 1, memberCount: 0 }))
    .toEqual({ currentExtra: 0, reservedSeats: 1, minExtra: 0, openSeats: 0, currentMonthly: 1000 });
});
