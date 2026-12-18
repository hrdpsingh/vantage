export const PERCENTAGE_SCALE = 100;
const DECIMAL_PLACES = 2;
const PRECISION_FACTOR = 10 ** DECIMAL_PLACES;

export function calculatePercentage(part: number, total: number): number {
  if (total === 0) {
    return 0;
  }

  return Math.round((part / total) * (PERCENTAGE_SCALE * PRECISION_FACTOR)) / PRECISION_FACTOR;
}
