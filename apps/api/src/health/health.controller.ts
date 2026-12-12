import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';
import { Public, TokenPayload } from '../common/security';
import { Req } from '@nestjs/common';
import { createAiProvider } from '../ai/ai.provider';
import { RedisService } from '../common/redis.service';
import { UploadsService } from '../uploads/uploads.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService, private readonly redis: RedisService, private readonly uploads: UploadsService) {}

  @Public() @Get()
  async health(@Req() req: any) {
    let db = 'up';
    try { await this.prisma.$queryRaw`SELECT 1`; } catch { db = 'down'; }
    const user = (req as any)?.user as TokenPayload | undefined;
    const isStaff = ['ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER', 'MODERATOR'].includes(user?.role ?? '');
    const internal = req?.headers?.['x-internal-health'] === process.env.INTERNAL_HEALTH_TOKEN && !!process.env.INTERNAL_HEALTH_TOKEN;
    if (!isStaff && !internal) {
      // Public liveness probe for load balancers: no topology/provider disclosure.
      return { status: db === 'up' ? 'ok' : 'degraded', timestamp: new Date().toISOString() };
    }
    const provider = createAiProvider();
    const redisStatus = this.redis.mode === 'redis' ? await this.redis.ping() : 'memory-fallback';
    return {
      status: db === 'up' ? 'ok' : 'degraded',
      database: db,
      redis: redisStatus,
      storage: await this.uploads.status(),
      ai: { provider: provider.name, model: provider.model, isMock: provider.isMock },
      timestamp: new Date().toISOString(),
    };
  }
}
