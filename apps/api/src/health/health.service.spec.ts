import { PrismaService } from '../prisma/prisma.service';
import { HealthService } from './health.service';

describe('HealthService', () => {
  beforeEach(() => {
    process.env.APP_TIMEZONE = 'America/La_Paz';
  });

  it('informa estado ok cuando PostgreSQL responde', async () => {
    const prisma = {
      $queryRaw: jest.fn().mockResolvedValue([{ resultado: 1 }]),
    } as unknown as PrismaService;
    const service = new HealthService(prisma);

    const result = await service.check();

    expect(result.status).toBe('ok');
    expect(result.database).toBe('up');
    expect(result.service).toBe('rrhh-api');
    expect(result.timezone).toBe('America/La_Paz');
    expect(result.responseTimeMs).toBeGreaterThanOrEqual(0);
  });

  it('informa estado degradado cuando PostgreSQL falla', async () => {
    const prisma = {
      $queryRaw: jest.fn().mockRejectedValue(new Error('sin conexión')),
    } as unknown as PrismaService;
    const service = new HealthService(prisma);

    const result = await service.check();

    expect(result.status).toBe('degraded');
    expect(result.database).toBe('down');
  });
});
