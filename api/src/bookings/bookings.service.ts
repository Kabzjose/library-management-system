import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    if (dto.startTime >= dto.endTime) throw new BadRequestException('End time must be after start time');
    const space = await this.prisma.space.findUnique({ where: { id: dto.spaceId } });
    if (!space || !space.active) throw new NotFoundException('Space not found or unavailable');
    const date = new Date(`${dto.date.slice(0, 10)}T00:00:00.000Z`);
    return this.prisma.$transaction(async (transaction) => {
      const conflict = await transaction.booking.findFirst({
        where: {
          spaceId: dto.spaceId, date, status: BookingStatus.CONFIRMED,
          startTime: { lt: dto.endTime }, endTime: { gt: dto.startTime },
        },
      });
      if (conflict) throw new ConflictException('This space is already booked for part of that time');
      return transaction.booking.create({ data: { userId, spaceId: dto.spaceId, date, startTime: dto.startTime, endTime: dto.endTime }, include: { space: true } });
    }, { isolationLevel: 'Serializable' });
  }

  findAll() {
    return this.prisma.booking.findMany({ include: { user: { select: { id: true, name: true, email: true } }, space: true }, orderBy: [{ date: 'asc' }, { startTime: 'asc' }] });
  }
}
