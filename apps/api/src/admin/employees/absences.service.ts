import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAbsenceDto, UpdateAbsenceDto } from './dto';

@Injectable()
export class AbsencesService {
  constructor(private prisma: PrismaService) {}

  async findByEmployee(employeeId: string, from?: string, to?: string) {
    const where: { employeeId: string; date?: { gte?: Date; lte?: Date } } = { employeeId };
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = new Date(from);
      if (to) where.date.lte = new Date(to);
    }
    return this.prisma.absence.findMany({
      where,
      orderBy: { date: 'desc' },
    });
  }

  async findOne(id: string) {
    const absence = await this.prisma.absence.findUnique({ where: { id } });
    if (!absence) throw new NotFoundException('Absence not found');
    return absence;
  }

  async create(dto: CreateAbsenceDto) {
    return this.prisma.absence.create({
      data: {
        employeeId: dto.employeeId,
        date: new Date(dto.date),
        type: dto.type,
        reason: dto.reason,
        approved: dto.approved ?? false,
        notes: dto.notes,
      },
    });
  }

  async update(id: string, dto: UpdateAbsenceDto) {
    await this.findOne(id);
    return this.prisma.absence.update({
      where: { id },
      data: {
        ...(dto.type !== undefined && { type: dto.type }),
        ...(dto.reason !== undefined && { reason: dto.reason }),
        ...(dto.approved !== undefined && { approved: dto.approved }),
        ...(dto.notes !== undefined && { notes: dto.notes }),
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.absence.delete({ where: { id } });
  }
}
