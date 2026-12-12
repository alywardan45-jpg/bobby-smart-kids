import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import * as argon2 from 'argon2';
import { createHash, randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { accessSecret, refreshSecret, TokenPayload } from '../common/security';

const hashToken = (t: string) => createHash('sha256').update(t).digest('hex');

async function hashPassword(plain: string): Promise<string> {
  return argon2.hash(plain, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
}

async function verifyPassword(plain: string, stored: string): Promise<boolean> {
  if (stored.startsWith('$argon2')) return argon2.verify(stored, plain).catch(() => false);
  return bcrypt.compare(plain, stored); // legacy bcrypt hashes (e.g. older seeds) — upgraded on login
}

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}

  async register(dto: { email: string; password: string; displayName: string; consentAi?: boolean }) {
    const email = dto.email.toLowerCase().trim();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException('An account with this email already exists');
    const user = await this.prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email,
          passwordHash: await hashPassword(dto.password),
          displayName: dto.displayName,
          role: 'PARENT',
          parentProfile: { create: {} },
        },
      });
      await tx.consentRecord.create({
        data: { userId: created.id, type: 'DATA_PROCESSING', granted: true, grantedAt: new Date() },
      });
      if (dto.consentAi) {
        await tx.consentRecord.create({
          data: { userId: created.id, type: 'PARENTAL_CONSENT_AI', granted: true, grantedAt: new Date() },
        });
      }
      await tx.auditLog.create({ data: { actorId: created.id, action: 'REGISTER', entity: 'User', entityId: created.id } });
      return created;
    });
    return this.issueTokens(user.id, user.email, user.role, user.displayName);
  }

  async login(emailRaw: string, password: string) {
    const email = emailRaw.toLowerCase().trim();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || user.deletedAt) {
      // Deleted accounts have their email anonymised, so this also covers
      // "account was deleted" cleanly without leaking whether it existed.
      throw new UnauthorizedException('الحساب غير موجود أو تم حذفه. إذا حذفت حسابك من قبل، سجّل بحساب جديد.');
    }
    if (user.status !== 'ACTIVE') {
      throw new UnauthorizedException('الحساب موقوف مؤقتًا. تواصل مع الدعم أو جرّب لاحقًا.');
    }
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new UnauthorizedException('Account is temporarily locked due to repeated failed attempts. Please try again later.');
    }
    let ok = await verifyPassword(password, user.passwordHash);
    if (ok && user.passwordHash.startsWith('$2')) {
      // Transparent upgrade of legacy bcrypt hashes to Argon2id.
      await this.prisma.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(password) } }).catch(() => undefined);
    }
    if (!ok) {
      const max = Number(process.env.LOGIN_MAX_FAILED_ATTEMPTS ?? 5);
      const lockExpired = Boolean(user.lockedUntil && user.lockedUntil <= new Date());
      // If a previous lock has just expired, restart the failure window rather
      // than immediately re-locking on the first new mistake.
      const attempts = lockExpired ? 1 : user.failedLoginAttempts + 1;
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: attempts,
          lockedUntil: attempts >= max ? new Date(Date.now() + Number(process.env.LOGIN_LOCK_MINUTES ?? 15) * 60_000) : null,
        },
      });
      throw new UnauthorizedException('Invalid email or password');
    }
    await this.prisma.user.update({
      where: { id: user.id },
      data: { failedLoginAttempts: 0, lockedUntil: null, lastLoginAt: new Date() },
    });
    return this.issueTokens(user.id, user.email, user.role, user.displayName);
  }

  async issueTokens(sub: string, email: string, role: TokenPayload['role'], displayName: string, childId?: string, userAgent?: string) {
    const accessPayload: TokenPayload = childId ? { sub, email, role, childId } : { sub, email, role };
    const accessToken = await this.jwt.signAsync(accessPayload, {
      secret: accessSecret(),
      expiresIn: (process.env.JWT_ACCESS_EXPIRES_IN ?? '900s') as any,
    });
    const jti = randomUUID();
    const refreshPayload: TokenPayload = { sub, email, role, childId, jti };
    const refreshToken = await this.jwt.signAsync(refreshPayload, {
      secret: refreshSecret(),
      expiresIn: `${Number(process.env.JWT_REFRESH_EXPIRES_DAYS ?? 7)}d`,
    });
    await this.prisma.refreshToken.create({
      data: {
        userId: sub,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + Number(process.env.JWT_REFRESH_EXPIRES_DAYS ?? 7) * 86_400_000),
        userAgent: userAgent?.slice(0, 300),
      },
    });
    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '900s',
      user: { id: sub, email, displayName, role, childId: childId ?? null },
    };
  }

  async refresh(raw: string) {
    let payload: TokenPayload;
    try {
      payload = await this.jwt.verifyAsync<TokenPayload>(raw, { secret: refreshSecret() });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
    const stored = await this.prisma.refreshToken.findUnique({ where: { tokenHash: hashToken(raw) } });
    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token revoked or expired');
    }
    if (stored.revokedAt) {
      // Reuse of an already-rotated/revoked token: treat as possible theft and
      // revoke every active descendant/session for this account.
      await this.prisma.refreshToken.updateMany({
        where: { userId: stored.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Refresh token revoked or expired');
    }
    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || user.deletedAt || user.status !== 'ACTIVE') throw new UnauthorizedException('Account unavailable');
    // Atomic claim: only one concurrent rotation can win this update.
    const claim = await this.prisma.refreshToken.updateMany({
      where: { id: stored.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    if (claim.count !== 1) {
      await this.prisma.refreshToken.updateMany({
        where: { userId: stored.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      throw new UnauthorizedException('Refresh token revoked or expired');
    }
    // Preserve the signed session role. A child-scoped refresh token must NEVER
    // be upgraded to the parent account role.
    if (payload.role === 'CHILD') {
      if (!payload.childId) throw new UnauthorizedException('Invalid child refresh token');
      const child = await this.prisma.childProfile.findFirst({
        where: { id: payload.childId, parentUserId: user.id, deletedAt: null },
        select: { status: true },
      });
      if (!child || child.status !== 'ACTIVE') throw new UnauthorizedException('Child profile unavailable');
    }
    const role = payload.role === 'CHILD' ? 'CHILD' : user.role;
    return this.issueTokens(user.id, user.email, role, user.displayName, payload.childId);
  }

  async logout(raw?: string): Promise<{ loggedOut: boolean }> {
    if (raw) {
      await this.prisma.refreshToken.updateMany({
        where: { tokenHash: hashToken(raw) },
        data: { revokedAt: new Date() },
      });
    }
    return { loggedOut: true };
  }

  async listSessions(userId: string) {
    const sessions = await this.prisma.refreshToken.findMany({
      where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' }, take: 20,
    });
    return sessions.map((sess) => ({
      id: sess.id, createdAt: sess.createdAt, expiresAt: sess.expiresAt,
      userAgent: sess.userAgent ?? 'unknown device',
    }));
  }

  async revokeSession(userId: string, sessionId: string) {
    const res = await this.prisma.refreshToken.updateMany({
      where: { id: sessionId, userId }, data: { revokedAt: new Date() },
    });
    if (res.count === 0) throw new UnauthorizedException('Session not found');
    return { revoked: true };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { parentProfile: true },
    });
    if (!user) throw new UnauthorizedException('User not found');
    const { passwordHash: _omit, ...safe } = user;
    return safe;
  }
}
