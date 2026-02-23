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
import { CreateTimeEntryDto, UpdateTimeEntryDto } from './dto';
import { TimeEntriesService } from './time-entries.service';

@Controller('admin/time-entries')
@UseGuards(JwtAuthGuard, SuperAdminGuard)
export class TimeEntriesController {
  constructor(private service: TimeEntriesService) {}

  @Get()
  findByEmployee(
    @Query('employeeId') employeeId: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.service.findByEmployee(employeeId, from, to);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateTimeEntryDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateTimeEntryDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
