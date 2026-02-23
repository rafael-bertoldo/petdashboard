import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'ok',
      service: 'pet-dashboard-api',
      timestamp: new Date().toISOString(),
    };
  }
}
