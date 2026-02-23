import { Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateEmployeeDto,
  TerminateEmployeeDto,
  UpdateEmployeeDto,
} from './dto';

@Injectable()
export class EmployeesService {
  constructor(private prisma: PrismaService) {}

  async findAll(includeTerminated = false) {
    const where = includeTerminated ? {} : { user: { active: true } };
    return this.prisma.employee.findMany({
      where,
      include: {
        user: { select: { id: true, email: true, name: true, role: true, active: true } },
      },
      orderBy: { admissionDate: 'desc' },
    });
  }

  async findOne(id: string) {
    const employee = await this.prisma.employee.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, email: true, name: true, role: true, active: true } },
      },
    });
    if (!employee) throw new NotFoundException('Employee not found');
    return employee;
  }

  async create(dto: CreateEmployeeDto) {
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email.trim().toLowerCase(),
        name: dto.name.trim(),
        password: hashedPassword,
        role: dto.role,
        active: true,
      },
    });
    return this.prisma.employee.create({
      data: {
        userId: user.id,
        admissionDate: new Date(dto.admissionDate),
        position: dto.position,
        department: dto.department,
        salary: dto.salary != null ? dto.salary : null,
        commissionPercent: dto.commissionPercent != null ? dto.commissionPercent : null,
        notes: dto.notes,
      },
      include: {
        user: { select: { id: true, email: true, name: true, role: true, active: true } },
      },
    });
  }

  async update(id: string, dto: UpdateEmployeeDto) {
    const employee = await this.findOne(id);
    if (dto.position !== undefined || dto.department !== undefined || dto.salary !== undefined || dto.commissionPercent !== undefined || dto.notes !== undefined) {
      await this.prisma.employee.update({
        where: { id },
        data: {
          position: dto.position,
          department: dto.department,
          salary: dto.salary != null ? dto.salary : undefined,
          commissionPercent: dto.commissionPercent != null ? dto.commissionPercent : undefined,
          notes: dto.notes,
        },
      });
    }
    if (dto.name !== undefined || dto.role !== undefined || dto.active !== undefined) {
      await this.prisma.user.update({
        where: { id: employee.userId },
        data: {
          ...(dto.name !== undefined && { name: dto.name.trim() }),
          ...(dto.role !== undefined && { role: dto.role }),
          ...(dto.active !== undefined && { active: dto.active }),
        },
      });
    }
    return this.findOne(id);
  }

  async terminate(id: string, dto: TerminateEmployeeDto) {
    const employee = await this.findOne(id);
    await this.prisma.employee.update({
      where: { id },
      data: {
        terminationDate: new Date(dto.terminationDate),
        terminationReason: dto.terminationReason,
      },
    });
    await this.prisma.user.update({
      where: { id: employee.userId },
      data: { active: false },
    });
    return this.findOne(id);
  }
}
