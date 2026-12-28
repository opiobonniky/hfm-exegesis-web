// Seat maths for an owner-managed Family or Group plan.
// All monetary values are in the smallest currency unit (cents).

export interface SeatPricingInput {
  /** Base plan price in cents. */
  price: number;
  /** Members included in the base price (including the owner). */
  includedMembers: number;
  /** Price of each additional member in cents, when the plan supports seats. */
  extraPrice?: number;
  /** Current total seat limit (`includedMembers + purchased extra seats`). */
  limit: number;
  /** Number of reserved seats, including pending invitations but not the owner. */
  memberCount: number;
}

export interface SeatPricing {
  /** Extra seats currently purchased. */
  currentExtra: number;
  /** Seats reserved including the owner. */
  reservedSeats: number;
  /** Smallest extra-seat count that still covers every reserved seat. */
  minExtra: number;
  /** Seats that can still be invited without buying more. */
  openSeats: number;
  /** Current monthly total in cents. */
  currentMonthly: number;
}

export function seatPricing({
  price,
  includedMembers,
  extraPrice = 0,
  limit,
  memberCount,
}: SeatPricingInput): SeatPricing {
  const currentExtra = Math.max(0, limit - includedMembers);
  const reservedSeats = memberCount + 1;
  return {
    currentExtra,
    reservedSeats,
    minExtra: Math.max(0, reservedSeats - includedMembers),
    openSeats: Math.max(0, limit - reservedSeats),
    currentMonthly: price + currentExtra * extraPrice,
  };
}

/** Monthly total in cents for a given number of extra seats. */
export function monthlyFor(price: number, extraPrice: number | undefined, extraSeats: number): number {
  return price + extraSeats * (extraPrice ?? 0);
}

type PeriodPrices = Pick<SeatPricingInput, "price" | "extraPrice">;

/** Compare published cent prices: each annual seat has already been rounded. */
export function annualSavings(month: PeriodPrices, year: PeriodPrices, seats: number) {
  if (seats && (month.extraPrice == null || year.extraPrice == null)) return 0;
  return Math.max(0, 12 * monthlyFor(month.price, month.extraPrice, seats)
    - monthlyFor(year.price, year.extraPrice, seats));
}
