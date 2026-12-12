import { Body, Controller, Delete, Get, Param, Post, Req, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { AuthService } from './auth.service';
import { LoginDto, RefreshDto, RegisterDto } from './auth.dto';
import { Public, Roles, TokenPayload } from '../common/security';
import { Throttle } from '../common/throttle.guard';
import { PrismaService } from '../prisma/prisma.service';

const ACCESS_COOKIE = 'bobby_access';
const REFRESH_COOKIE = 'bobby_refresh';
const CHILD_ACCESS_COOKIE = 'bobby_child_access';
const CHILD_REFRESH_COOKIE = 'bobby_child_refresh';

class OptionalRefreshDto {
  @IsOptional() @IsString() refreshToken?: string;
}

class DeviceTokenDto {
  @IsString() token!: string;
  @IsOptional() @IsString() platform?: string;
}

export function cookieNamesForRole(role: string) {
  return role === 'CHILD'
    ? { access: CHILD_ACCESS_COOKIE, refresh: CHILD_REFRESH_COOKIE }
    : { access: ACCESS_COOKIE, refresh: REFRESH_COOKIE };
}

export function cookieSecure(): boolean {
  // Secure cookies require HTTPS. Local HTTP demos must not mark cookies Secure
  // (browsers then drop them and sessions appear to vanish). Production HTTPS
  // deployments set COOKIE_SECURE=true explicitly.
  if (process.env.COOKIE_SECURE != null) return process.env.COOKIE_SECURE === 'true';
  return process.env.NODE_ENV === 'production';
}

function setAuthCookies(res: any, tokens: { accessToken: string; refreshToken: string; user?: { role?: string } }) {
  const names = cookieNamesForRole(tokens.user?.role ?? 'PARENT');
  const secure = cookieSecure();
  const accessMaxAge = 15 * 60 * 1000;
  const refreshDays = Number(process.env.JWT_REFRESH_EXPIRES_DAYS ?? 7);
  res.cookie(names.access, tokens.accessToken, {
    httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: accessMaxAge,
  });
  res.cookie(names.refresh, tokens.refreshToken, {
    httpOnly: true, secure, sameSite: 'lax', path: '/api/v1/auth', maxAge: refreshDays * 86_400_000,
  });
}

function clearAuthCookies(res: any, roleHint?: string) {
  const names = cookieNamesForRole(roleHint ?? 'PARENT');
  // Only clear the OTHER audience jar here. Clearing the jar we are about to
  // (re)set emits empty same-name Set-Cookie headers first, and cookie parsers
  // that keep the first value would then see an empty token ("logged out").
  const other = names.access === ACCESS_COOKIE
    ? { access: CHILD_ACCESS_COOKIE, refresh: CHILD_REFRESH_COOKIE }
    : { access: ACCESS_COOKIE, refresh: REFRESH_COOKIE };
  res.clearCookie(other.access, { path: '/' });
  res.clearCookie(other.refresh, { path: '/api/v1/auth' });
}

function clearAllAuthCookies(res: any) {
  res.clearCookie(ACCESS_COOKIE, { path: '/' });
  res.clearCookie(REFRESH_COOKIE, { path: '/api/v1/auth' });
  res.clearCookie(CHILD_ACCESS_COOKIE, { path: '/' });
  res.clearCookie(CHILD_REFRESH_COOKIE, { path: '/api/v1/auth' });
}

function publicAuthResponse(tokens: any, req: any) {
  const isWeb = Boolean(req?.headers?.['x-bobby-client']);
  if (!isWeb) return tokens;
  const { accessToken: _a, refreshToken: _r, ...safe } = tokens;
  return safe;
}

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService, private readonly prisma: PrismaService) {}

  @Public() @Throttle('auth-register', 10, 3600) @Post('register')
  async register(@Body() dto: RegisterDto, @Req() req: any, @Res({ passthrough: true }) res: any) {
    const tokens = await this.auth.register(dto);
    clearAuthCookies(res);
    setAuthCookies(res, tokens);
    return publicAuthResponse(tokens, req);
  }

  @Public() @Throttle('auth-login', 10, 60) @Post('login')
  async login(@Body() dto: LoginDto, @Req() req: any, @Res({ passthrough: true }) res: any) {
    const tokens = await this.auth.login(dto.email, dto.password);
    clearAuthCookies(res);
    setAuthCookies(res, tokens);
    return publicAuthResponse(tokens, req);
  }

  @Public() @Throttle('auth-refresh', 30, 60) @Post('refresh')
  async refresh(@Body() dto: OptionalRefreshDto, @Req() req: any, @Res({ passthrough: true }) res: any) {
    // If the credential came from the refresh cookie (browser session), require
    // the custom header as CSRF proof. Body-token API/mobile calls are unaffected.
    const audience = String(req.headers?.['x-bobby-audience'] ?? '').toLowerCase();
    const cookieRaw = audience === 'child'
      ? req.cookies?.[CHILD_REFRESH_COOKIE]
      : audience === 'parent'
        ? req.cookies?.[REFRESH_COOKIE]
        : (req.cookies?.[REFRESH_COOKIE] ?? req.cookies?.[CHILD_REFRESH_COOKIE]);
    if (!dto.refreshToken && cookieRaw && !req.headers?.['x-bobby-client']) {
      const { ForbiddenException } = await import('@nestjs/common');
      throw new ForbiddenException('Missing x-bobby-client header for cookie-authenticated request');
    }
    const raw = dto.refreshToken ?? cookieRaw;
    const tokens = await this.auth.refresh(raw ?? '');
    setAuthCookies(res, tokens);
    return publicAuthResponse(tokens, req);
  }

  @Throttle('auth-logout', 30, 60) @Post('logout')
  async logout(@Body() dto: OptionalRefreshDto, @Req() req: any, @Res({ passthrough: true }) res: any) {
    const tokensToRevoke = [dto.refreshToken, req.cookies?.[REFRESH_COOKIE], req.cookies?.[CHILD_REFRESH_COOKIE]].filter(Boolean) as string[];
    await Promise.all(tokensToRevoke.map((raw) => this.auth.logout(raw)));
    clearAllAuthCookies(res);
    return { loggedOut: true };
  }

  @Roles('PARENT', 'ADMIN', 'SUPER_ADMIN') @ApiBearerAuth() @Get('sessions')
  sessions(@Req() req: any) {
    return this.auth.listSessions((req.user as TokenPayload).sub);
  }

  @Roles('PARENT', 'ADMIN', 'SUPER_ADMIN') @Throttle('auth-session-revoke', 30, 60) @ApiBearerAuth() @Delete('sessions/:id')
  revokeSession(@Req() req: any, @Param('id') id: string) {
    return this.auth.revokeSession((req.user as TokenPayload).sub, id);
  }

  @Roles('PARENT', 'ADMIN', 'SUPER_ADMIN') @Throttle('auth-device-token', 30, 3600) @ApiBearerAuth() @Post('device-token')
  async registerDevice(@Req() req: any, @Body() dto: DeviceTokenDto) {
    const userId = (req.user as TokenPayload).sub;
    await this.prisma.deviceToken.upsert({
      where: { token: dto.token },
      update: { userId, platform: dto.platform ?? 'unknown' },
      create: { userId, token: dto.token, platform: dto.platform ?? 'unknown' },
    });
    return { registered: true };
  }

  @Roles('PARENT', 'ADMIN', 'SUPER_ADMIN', 'CONTENT_MANAGER', 'MODERATOR', 'CHILD') @ApiBearerAuth() @Get('me')
  me(@Req() req: any) {
    const user = req.user as TokenPayload;
    if (user.role === 'CHILD') {
      return { id: user.sub, email: user.email, role: 'CHILD', childId: user.childId ?? null, displayName: 'Child session' };
    }
    return this.auth.me(user.sub);
  }
}
