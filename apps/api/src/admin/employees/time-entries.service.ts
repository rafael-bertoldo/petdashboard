import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTimeEntryDto, UpdateTimeEntryDto } from './dto';

@Injectable()
export class TimeEntriesService {
  constructor(private prisma: PrismaService) {}

  async findByEmployee(employeeId: string, from?: string, to?: string) {
    const where: { employeeId: string; date?: { gte?: Date; lte?: Date } } = { employeeId };
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = new Date(from);
      if (to) where.date.lte = new Date(to);
    }
    return this.prisma.timeEntry.findMany({
      where,
      orderBy: [{ date: 'desc' }, { clockIn: 'desc' }],
    });
  }

  async findOne(id: string) {
    const entry = await this.prisma.timeEntry.findUnique({ where: { id } });
    if (!entry) throw new NotFoundException('Time entry not found');
    return entry;
  }

  async create(dto: CreateTimeEntryDto) {
    return this.prisma.timeEntry.create({
      data: {
        employeeId: dto.employeeId,
        date: new Date(dto.date),
        clockIn: new Date(dto.clockIn),
        clockOut: dto.clockOut ? new Date(dto.clockOut) : null,
        breakMinutes: dto.breakMinutes ?? 0,
        notes: dto.notes,
      },
    });
  }

  async update(id: string, dto: UpdateTimeEntryDto) {
    await this.findOne(id);
    return this.prisma.timeEntry.update({
      where: { id },
      data: {
        ...(dto.clockIn !== undefined && { clockIn: new Date(dto.clockIn) }),
        ...(dto.clockOut !== undefined && { clockOut: new Date(dto.clockOut) }),
        ...(dto.breakMinutes !== undefined && { breakMinutes: dto.breakMinutes }),
        ...(dto.notes !== undefined && { notes: dto.notes }),
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.timeEntry.delete({ where: { id } });
  }
}
