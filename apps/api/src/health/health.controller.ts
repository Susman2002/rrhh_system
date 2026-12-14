import { Controller, Get, Res } from '@nestjs/common';
import type { Response } from 'express';
import { HealthCheckResult, HealthService } from './health.service';

@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  async check(@Res({ passthrough: true }) response: Response): Promise<HealthCheckResult> {
    const result = await this.healthService.check();
    response.status(result.status === 'ok' ? 200 : 503);
    return result;
  }
}
