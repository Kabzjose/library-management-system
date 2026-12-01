/** Calculates a simple daily fine, rounding each late day up to a whole day. */
export function calculateFine(dueDate: Date, returnDate: Date, ratePerDay: number): number {
  if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
    throw new RangeError('ratePerDay must be a finite, non-negative number');
  }
  const lateMilliseconds = returnDate.getTime() - dueDate.getTime();
  if (lateMilliseconds <= 0) return 0;
  const lateDays = Math.ceil(lateMilliseconds / (24 * 60 * 60 * 1000));
  return Math.round(lateDays * ratePerDay * 100) / 100;
}
