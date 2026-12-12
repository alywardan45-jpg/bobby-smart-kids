import { Global, Module } from '@nestjs/common';
import { RedisService } from './redis.service';
import { MetricsService } from './metrics.service';

@Global()
@Module({ providers: [RedisService, MetricsService], exports: [RedisService, MetricsService] })
export class InfraModule {}
