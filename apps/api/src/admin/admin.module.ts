import { Module } from '@nestjs/common';
import { AbsencesController } from './employees/absences.controller';
import { AbsencesService } from './employees/absences.service';
import { EmployeesController } from './employees/employees.controller';
import { EmployeesService } from './employees/employees.service';
import { TimeEntriesController } from './employees/time-entries.controller';
import { TimeEntriesService } from './employees/time-entries.service';

@Module({
  controllers: [
    EmployeesController,
    TimeEntriesController,
    AbsencesController,
  ],
  providers: [EmployeesService, TimeEntriesService, AbsencesService],
})
export class AdminModule {}
