import { describe, expect, it } from '@jest/globals';
import { calculateFine } from './fine-calculator';

describe('calculateFine', () => {
  const dueDate = new Date('2026-01-01T12:00:00.000Z');

  it('charges no fine for an on-time return', () => {
    expect(calculateFine(dueDate, new Date('2026-01-01T12:00:00.000Z'), 5)).toBe(0);
  });

  it('charges one daily rate for a return one day late', () => {
    expect(calculateFine(dueDate, new Date('2026-01-02T12:00:00.000Z'), 5)).toBe(5);
  });
});
