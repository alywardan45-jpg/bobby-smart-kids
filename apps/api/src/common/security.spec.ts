import { ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { JwtAuthGuard, RolesGuard } from './security';

describe('RolesGuard', () => {
  const reflector = new Reflector();
  const guard = new RolesGuard(reflector);

  function ctx(role: string, required: string[] | undefined): ExecutionContext {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValueOnce(required);
    return {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({ getRequest: () => ({ user: { role } }) }),
    } as unknown as ExecutionContext;
  }

  afterEach(() => jest.restoreAllMocks());

  it('allows SUPER_ADMIN for any staff requirement', () => {
    expect(guard.canActivate(ctx('SUPER_ADMIN', ['CONTENT_MANAGER']))).toBe(true);
  });

  it('allows ADMIN for staff requirements except SUPER_ADMIN-only', () => {
    expect(guard.canActivate(ctx('ADMIN', ['CONTENT_MANAGER']))).toBe(true);
    expect(() => guard.canActivate(ctx('ADMIN', ['SUPER_ADMIN']))).toThrow(ForbiddenException);
  });

  it('blocks CHILD from PARENT endpoints', () => {
    expect(() => guard.canActivate(ctx('CHILD', ['PARENT']))).toThrow(ForbiddenException);
  });
});

describe('JwtAuthGuard dual-cookie audience selection', () => {
  const prevSecret = process.env.JWT_ACCESS_SECRET;

  beforeAll(() => {
    process.env.JWT_ACCESS_SECRET = 'test-access-secret-for-unit-tests-0123456789';
  });

  afterAll(() => {
    process.env.JWT_ACCESS_SECRET = prevSecret;
  });

  it('honours x-bobby-audience when both parent and child cookies are present', async () => {
    const jwt = new JwtService({ secret: process.env.JWT_ACCESS_SECRET });
    const parentToken = await jwt.signAsync({ sub: 'u1', email: 'p@bobby.local', role: 'PARENT' });
    const childToken = await jwt.signAsync({ sub: 'u1', email: 'p@bobby.local', role: 'CHILD', childId: 'c1' });
    const prisma: any = {
      user: { findUnique: jest.fn().mockResolvedValue({ status: 'ACTIVE', deletedAt: null, role: 'PARENT' }) },
      childProfile: { findFirst: jest.fn().mockResolvedValue({ status: 'ACTIVE' }) },
    };
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue(false) } as unknown as Reflector;
    const guard = new JwtAuthGuard(jwt, reflector, prisma);

    const makeCtx = (audience?: string) => {
      const req: any = {
        method: 'GET',
        headers: audience ? { 'x-bobby-audience': audience } : {},
        cookies: { bobby_access: parentToken, bobby_child_access: childToken },
      };
      return {
        req,
        ctx: {
          getHandler: () => ({}),
          getClass: () => ({}),
          switchToHttp: () => ({ getRequest: () => req }),
        } as unknown as ExecutionContext,
      };
    };

    const p = makeCtx('parent');
    expect(await guard.canActivate(p.ctx)).toBe(true);
    expect(p.req.user.role).toBe('PARENT');

    const c = makeCtx('child');
    expect(await guard.canActivate(c.ctx)).toBe(true);
    expect(c.req.user.role).toBe('CHILD');
    expect(c.req.user.childId).toBe('c1');

    // Missing child cookie when audience=child must reject instead of falling back to parent cookie
    const missingChildReq: any = {
      method: 'GET',
      headers: { 'x-bobby-audience': 'child' },
      cookies: { bobby_access: parentToken },
    };
    const missingCtx = {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({ getRequest: () => missingChildReq }),
    } as unknown as ExecutionContext;
    await expect(guard.canActivate(missingCtx)).rejects.toThrow(UnauthorizedException);
  });
});
