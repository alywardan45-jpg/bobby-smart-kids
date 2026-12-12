import { CanActivate, ExecutionContext, HttpException, Injectable, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RedisService } from './redis.service';

export const THROTTLE_KEY = 'throttle';

/** Usage: @Throttle('auth-login', 5, 60) — max N requests per window (seconds) per client IP (+ user id when present). */
export const Throttle = (bucket: string, limit: number, windowSeconds: number) =>
  SetMetadata(THROTTLE_KEY, { bucket, limit, windowSeconds });

@Injectable()
export class ThrottleGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly redis: RedisService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const meta = this.reflector.getAllAndOverride<{ bucket: string; limit: number; windowSeconds: number }>(THROTTLE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!meta) return true;
    const req = context.switchToHttp().getRequest();
    const ip = String(req.ip ?? req.headers?.['x-forwarded-for'] ?? 'unknown').split(',')[0].trim();
    const userPart = req.user?.sub ? `:u-${req.user.sub}` : '';
    const key = `throttle:${meta.bucket}:${ip}${userPart}`;
    const count = await this.redis.incr(key, meta.windowSeconds);
    const res = context.switchToHttp().getResponse();
    try { res.setHeader('x-ratelimit-limit', String(meta.limit)); res.setHeader('x-ratelimit-remaining', String(Math.max(0, meta.limit - count))); } catch { /* headers optional */ }
    if (count > meta.limit) {
      throw new HttpException('Too many requests. Please wait a moment and try again.', 429);
    }
    return true;
  }
}
