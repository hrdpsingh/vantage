export const MILLISECONDS_PER_SECOND = 1000;

export function unixSecondsToIsoString(unixSeconds: number): string {
  return new Date(unixSeconds * MILLISECONDS_PER_SECOND).toISOString();
}
