import { Injectable } from '@nestjs/common';

interface RouteStat { count: number; errors: number }

/** Lightweight in-process counters (single-instance MVP). Exposed via ADMIN /admin/metrics. */
@Injectable()
export class MetricsService {
  private requestsTotal = 0;
  private errors5xx = 0;
  private aiCalls = 0;
  private readonly byRoute = new Map<string, RouteStat>();
  private readonly startedAt = Date.now();

  private static readonly MAX_ROUTES = 200;

  /** Normalize attacker-controlled paths to a bounded route template. */
  normalizeRouteKey(method: string, rawPath: string): string {
    let path = (rawPath || '').split('?')[0];
    path = path
      .replace(/\/api\/v1\//, '')
      .replace(/\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '/:id')
      .replace(/\/(\d+)(\/|$)/g, '/:id$2');
    // Collapse anything still containing high-entropy segments.
    const segments = path.split('/').filter(Boolean);
    const normalized = segments.map((seg) => {
      if (seg.length >= 24 && /^[A-Za-z0-9_-]+$/.test(seg) && /\d/.test(seg) && /[A-Za-z]/.test(seg)) return ':id';
      return seg;
    }).join('/');
    return `${method} /${normalized}`.slice(0, 120);
  }

  recordRequest(routeKey: string, status: number) {
    this.requestsTotal++;
    if (status >= 500) this.errors5xx++;
    if (this.byRoute.size >= MetricsService.MAX_ROUTES && !this.byRoute.has(routeKey)) {
      routeKey = 'OTHER';
    }
    const cur = this.byRoute.get(routeKey) ?? { count: 0, errors: 0 };
    cur.count++;
    if (status >= 400) cur.errors++;
    this.byRoute.set(routeKey, cur);
  }

  recordAiCall() { this.aiCalls++; }

  snapshot() {
    return {
      uptimeSeconds: Math.round((Date.now() - this.startedAt) / 1000),
      requestsTotal: this.requestsTotal,
      errors5xx: this.errors5xx,
      aiCalls: this.aiCalls,
      routes: [...this.byRoute.entries()].map(([route, s]) => ({ route, count: s.count, errors: s.errors })).sort((a, b) => b.count - a.count).slice(0, 25),
    };
  }
}
