import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export type HealthStatus = 'ok' | 'degraded';
export type DatabaseStatus = 'up' | 'down';

export interface HealthCheckResult {
  status: HealthStatus;
  service: string;
  version: string;
  timestamp: string;
  timezone: string;
  database: DatabaseStatus;
  uptimeSeconds: number;
  responseTimeMs: number;
}

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(private readonly prisma: PrismaService) {}

  async check(): Promise<HealthCheckResult> {
    const startedAt = Date.now();
    let database: DatabaseStatus = 'up';

    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch (error) {
      database = 'down';
      const message = error instanceof Error ? error.message : 'Error desconocido';
      this.logger.warn(`La verificación de PostgreSQL falló: ${message}`);
    }

    return {
      status: database === 'up' ? 'ok' : 'degraded',
      service: 'rrhh-api',
      version: process.env.npm_package_version ?? '0.1.0',
      timestamp: new Date().toISOString(),
      timezone: process.env.APP_TIMEZONE ?? 'America/La_Paz',
      database,
      uptimeSeconds: Math.floor(process.uptime()),
      responseTimeMs: Date.now() - startedAt,
    };
  }
}
