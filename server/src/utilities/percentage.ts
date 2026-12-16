const PERCENTAGE_SCALE = 100;
const DEFAULT_DECIMAL_PLACES = 2;

export function calculatePercentage(
  part: number,
  total: number,
  decimalPlaces = DEFAULT_DECIMAL_PLACES,
): number {
  if (total === 0) {
    return 0;
  }

  const precisionFactor = 10 ** decimalPlaces;
  return Math.round((part / total) * (PERCENTAGE_SCALE * precisionFactor)) / precisionFactor;
}
