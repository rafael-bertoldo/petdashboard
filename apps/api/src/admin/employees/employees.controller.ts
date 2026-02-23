import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { SuperAdminGuard } from '../../auth/super-admin.guard';
import {
  CreateEmployeeDto,
  TerminateEmployeeDto,
  UpdateEmployeeDto,
} from './dto';
import { EmployeesService } from './employees.service';

@Controller('admin/employees')
@UseGuards(JwtAuthGuard, SuperAdminGuard)
export class EmployeesController {
  constructor(private service: EmployeesService) {}

  @Get()
  findAll(@Query('includeTerminated') includeTerminated?: string) {
    return this.service.findAll(includeTerminated === 'true');
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateEmployeeDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateEmployeeDto) {
    return this.service.update(id, dto);
  }

  @Post(':id/terminate')
  terminate(@Param('id') id: string, @Body() dto: TerminateEmployeeDto) {
    return this.service.terminate(id, dto);
  }
}
