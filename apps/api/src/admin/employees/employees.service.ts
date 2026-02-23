import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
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

  async findAll(opts: {
    includeTerminated?: boolean;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    search?: string;
  } = {}) {
    const {
      includeTerminated = false,
      page = 1,
      limit = 10,
      sortBy = 'admissionDate',
      sortOrder = 'desc',
      search,
    } = opts;
    const where: { status?: { not: string }; user?: { name: { contains: string; mode: 'insensitive' } } } = includeTerminated
      ? {}
      : { status: { not: 'inactive' } };
    if (search && search.trim()) {
      where.user = { name: { contains: search.trim(), mode: 'insensitive' } };
    }
    const orderBy =
      sortBy === 'name'
        ? { user: { name: sortOrder } }
        : sortBy === 'department'
          ? { department: sortOrder }
          : sortBy === 'status'
            ? { status: sortOrder }
            : { admissionDate: sortOrder };
    const skip = Math.max(0, (page - 1) * limit);
    const take = Math.min(100, Math.max(1, limit));
    const [list, total] = await Promise.all([
      this.prisma.employee.findMany({
        where,
        include: {
          user: { select: { id: true, email: true, name: true, role: true, active: true } },
        },
        orderBy,
        skip,
        take,
      }),
      this.prisma.employee.count({ where }),
    ]);
    return { data: Array.isArray(list) ? list : [], total };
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
    const email = dto.email.trim().toLowerCase();
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
      include: { employee: true },
    });
    if (existingUser) {
      if (existingUser.employee) {
        throw new ConflictException('Este e-mail já está cadastrado como funcionário.');
      }
      // Usuário existe mas não tem Employee: vincular como funcionário para aparecer na lista
      const hashedPassword = await bcrypt.hash(dto.password, 10);
      await this.prisma.user.update({
        where: { id: existingUser.id },
        data: {
          name: dto.name.trim(),
          role: dto.role,
          password: hashedPassword,
          active: true,
        },
      });
      return this.prisma.employee.create({
        data: {
          userId: existingUser.id,
          admissionDate: new Date(dto.admissionDate),
          status: 'active',
          freelance: dto.freelance ?? false,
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
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        email,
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
        status: 'active',
        freelance: dto.freelance ?? false,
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
    const userData: { name?: string; role?: string; active?: boolean } = {};
    if (dto.name !== undefined) userData.name = dto.name.trim();
    if (dto.role !== undefined) userData.role = dto.role;
    if (dto.status !== undefined) {
      userData.active = dto.status === 'active';
    } else if (dto.active !== undefined) {
      userData.active = dto.active;
    }
    if (Object.keys(userData).length > 0) {
      await this.prisma.user.update({
        where: { id: employee.userId },
        data: userData,
      });
    }
    const employeeData: Record<string, unknown> = {};
    if (dto.position !== undefined) employeeData.position = dto.position;
    if (dto.department !== undefined) employeeData.department = dto.department;
    if (dto.freelance !== undefined) employeeData.freelance = dto.freelance;
    if (dto.salary !== undefined) employeeData.salary = dto.salary;
    if (dto.commissionPercent !== undefined) employeeData.commissionPercent = dto.commissionPercent;
    if (dto.notes !== undefined) employeeData.notes = dto.notes;
    if (dto.status !== undefined) employeeData.status = dto.status;
    if (Object.keys(employeeData).length > 0) {
      await this.prisma.employee.update({
        where: { id },
        data: employeeData,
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
        status: 'inactive',
      },
    });
    await this.prisma.user.update({
      where: { id: employee.userId },
      data: { active: false },
    });
    return this.findOne(id);
  }
}
