import { CanActivate, ExecutionContext, ForbiddenException, Injectable, SetMetadata, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';

export type Role = 'PARENT' | 'ADMIN' | 'SUPER_ADMIN' | 'CONTENT_MANAGER' | 'MODERATOR' | 'CHILD';

export const STAFF_ROLES: Role[] = ['ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER', 'MODERATOR'];

export interface TokenPayload {
  sub: string;
  email: string;
  role: Role;
  childId?: string;
  jti?: string;
}

export const ROLES_KEY = 'roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

function assertStrongSecret(name: string, value: string | undefined): string {
  if (!value) throw new Error(`${name} is not set`);
  const weak = ['change-me', 'placeholder', 'replace-with', 'dev-only', 'CHANGE_ME', 'minioadmin'];
  if (value.length < 32 || weak.some((w) => value.toLowerCase().includes(w.toLowerCase()))) {
    throw new Error(`${name} must be at least 32 characters and must not be a placeholder/default value`);
  }
  return value;
}

export function accessSecret(): string {
  return assertStrongSecret('JWT_ACCESS_SECRET', process.env.JWT_ACCESS_SECRET);
}
export function refreshSecret(): string {
  const refresh = assertStrongSecret('JWT_REFRESH_SECRET', process.env.JWT_REFRESH_SECRET);
  const access = process.env.JWT_ACCESS_SECRET;
  if (access && refresh === access) throw new Error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must differ');
  return refresh;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService, private readonly reflector: Reflector, private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()]);
    if (isPublic) return true;
    const req = context.switchToHttp().getRequest();
    const header: string | undefined = req.headers?.authorization;
    const anyCookies: Record<string, string> = (req as any).cookies ?? {};
    const hasBearer = Boolean(header?.startsWith('Bearer '));
    // Parent and child sessions coexist in the browser. When the client declares
    // its intended audience via `x-bobby-audience`, honour it strictly so a child
    // cookie never masks a parent/staff request (or vice versa). Otherwise fall back
    // to child-first for compatibility with raw cookie callers.
    const audience = String(req.headers?.['x-bobby-audience'] ?? '').toLowerCase();
    const cookieCandidates: string[] = hasBearer
      ? []
      : audience === 'parent'
        ? [anyCookies.bobby_access].filter(Boolean) as string[]
        : audience === 'child'
          ? [anyCookies.bobby_child_access].filter(Boolean) as string[]
          : [anyCookies.bobby_child_access, anyCookies.bobby_access].filter(Boolean) as string[];
    const raw = hasBearer ? header!.slice(7) : cookieCandidates[0];
    // CSRF defense for cookie-authenticated mutations: browsers cannot set this
    // custom header cross-origin without a CORS preflight, so its presence proves intent.
    const usedCookie = !hasBearer && cookieCandidates.length > 0;
    const method = String(req.method ?? 'GET').toUpperCase();
    if (usedCookie && !['GET', 'HEAD', 'OPTIONS'].includes(method) && !req.headers?.['x-bobby-client']) {
      throw new ForbiddenException('Missing x-bobby-client header for cookie-authenticated request');
    }
    if (!raw) throw new UnauthorizedException('Missing bearer token');
    try {
      let payload: TokenPayload | null = null;
      let lastError: unknown = null;
      const candidates = hasBearer ? [raw] : cookieCandidates;
      for (const candidate of candidates) {
        try {
          const verified = await this.jwt.verifyAsync<TokenPayload>(candidate, { secret: accessSecret() });
          // Audience must match the jar the token actually came from.
          if (candidate === anyCookies.bobby_child_access && verified.role !== 'CHILD') throw new Error('cookie audience mismatch');
          if (candidate === anyCookies.bobby_access && verified.role === 'CHILD') throw new Error('cookie audience mismatch');
          if (verified.role === 'CHILD' && !verified.childId) throw new Error('child token missing childId');
          payload = verified;
          break;
        } catch (e) { lastError = e; }
      }
      if (!payload) throw lastError ?? new Error('invalid token');
      // Immediate revocation: re-check the account's live status so deleted or
      // disabled accounts lose access now, not at access-token expiry.
      const account = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: { status: true, deletedAt: true, role: true },
      });
      if (!account || account.deletedAt || account.status !== 'ACTIVE') {
        throw new Error('account inactive');
      }
      if (payload.role === 'CHILD') {
        const child = await this.prisma.childProfile.findFirst({
          where: { id: payload.childId, parentUserId: payload.sub, deletedAt: null },
          select: { status: true },
        });
        if (!child || child.status === 'PENDING_DELETION') {
          throw new Error('child inactive');
        }
      }
      // Child-scoped tokens keep their signed CHILD role; everyone else follows the live DB role.
      if (payload.role !== 'CHILD') payload.role = account.role;
      req.user = payload;
      req.authViaCookie = usedCookie;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
    return true;
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [context.getHandler(), context.getClass()]);
    if (!required || required.length === 0) return true;
    const req = context.switchToHttp().getRequest();
    const role: Role | undefined = req.user?.role;
    if (!role) throw new ForbiddenException('Insufficient role for this operation');
    // SUPER_ADMIN satisfies every staff requirement; ADMIN satisfies staff-level requirements (except SUPER_ADMIN-only).
    if (role === 'SUPER_ADMIN' && required.some((r) => STAFF_ROLES.includes(r))) return true;
    if (role === 'ADMIN' && required.some((r) => r !== 'SUPER_ADMIN' && STAFF_ROLES.includes(r))) return true;
    if (!required.includes(role)) throw new ForbiddenException('Insufficient role for this operation');
    return true;
  }
}
