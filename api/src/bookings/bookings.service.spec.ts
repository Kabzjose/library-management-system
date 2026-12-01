import { ConflictException } from '@nestjs/common';
import { describe, expect, it, jest } from '@jest/globals';
import { PrismaService } from '../prisma/prisma.service';
import { BookingsService } from './bookings.service';

describe('BookingsService', () => {
  it('throws ConflictException when a booking overlaps an existing booking', async () => {
    const transaction = {
      booking: {
        findFirst: jest.fn<() => Promise<{ id: number }>>().mockResolvedValue({ id: 1 }),
        create: jest.fn(),
      },
    };
    const prisma = {
      space: {
        findUnique: jest.fn<() => Promise<{ id: number; active: boolean }>>().mockResolvedValue({ id: 1, active: true }),
      },
      $transaction: jest.fn((callback: (tx: typeof transaction) => Promise<unknown>) => callback(transaction)),
    } as unknown as PrismaService;
    const service = new BookingsService(prisma);

    await expect(service.create(1, {
      spaceId: 1,
      date: '2026-01-01',
      startTime: '10:30',
      endTime: '11:30',
    })).rejects.toBeInstanceOf(ConflictException);
    expect(transaction.booking.create).not.toHaveBeenCalled();
  });
});
