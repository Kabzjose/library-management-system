import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const LOAN_DAYS = 14;
const FINE_PER_DAY = 1;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const bookIds = [...new Set(dto.bookIds)];
    const books = await this.prisma.book.findMany({ where: { id: { in: bookIds } }, select: { id: true } });
    if (books.length !== bookIds.length) throw new BadRequestException('One or more books do not exist');
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + LOAN_DAYS);
    return this.prisma.$transaction(bookIds.map((bookId) => this.prisma.borrowRequest.create({
      data: { userId, bookId, dueDate }, include: { book: true },
    })));
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({ include: { user: { select: { id: true, name: true, email: true } }, book: true }, orderBy: { requestedAt: 'desc' } });
  }

  async update(id: number, dto: UpdateBorrowRequestDto) {
    const existing = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Borrow request not found');
    if (dto.status === BorrowStatus.RETURNED) {
      const returnedAt = dto.returnedAt ? new Date(dto.returnedAt) : new Date();
      const amount = calculateFine(existing.dueDate, returnedAt, FINE_PER_DAY);
      return this.prisma.borrowRequest.update({ where: { id }, data: { status: dto.status, returnedAt, fineAmount: new Prisma.Decimal(amount) }, include: { user: true, book: true } });
    }
    return this.prisma.borrowRequest.update({ where: { id }, data: { status: dto.status }, include: { user: true, book: true } });
  }
}
