const NANOSECONDS_PER_MILLISECOND = 1_000_000n;

export function convertNanosecondsToDate(nanoseconds: string): Date {
  return new Date(Number(BigInt(nanoseconds) / NANOSECONDS_PER_MILLISECOND));
}

export function compareNanoseconds(first: string, second: string): number {
  const difference = BigInt(first) - BigInt(second);

  if (difference < 0n) return -1;
  if (difference > 0n) return 1;

  return 0;
}
