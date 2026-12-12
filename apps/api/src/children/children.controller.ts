import { Body, Controller, Delete, Get, Param, Patch, Post, Req, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ChildrenService } from './children.service';
import { CreateChildDto, UpdateChildDto } from './children.dto';
import { Roles, TokenPayload } from '../common/security';
import { Throttle } from '../common/throttle.guard';
import { AuthService } from '../auth/auth.service';
import { cookieNamesForRole, cookieSecure } from '../auth/auth.controller';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('children')
@ApiBearerAuth()
@Controller('children')
export class ChildrenController {
  constructor(private readonly children: ChildrenService, private readonly auth: AuthService, private readonly prisma: PrismaService) {}

  @Roles('PARENT') @Throttle('children-create', 20, 3600) @Post()
  create(@Req() req: any, @Body() dto: CreateChildDto) {
    return this.children.create((req.user as TokenPayload).sub, dto);
  }

  @Roles('PARENT') @Get()
  list(@Req() req: any) { return this.children.listForParent((req.user as TokenPayload).sub); }

  @Roles('PARENT', 'CHILD') @Get(':id')
  get(@Req() req: any, @Param('id') id: string) {
    const user = req.user as TokenPayload;
    return user.role === 'CHILD'
      ? this.children.getForChildAccess(user, id)
      : this.children.getForParent(user.sub, id);
  }

  @Roles('PARENT') @Patch(':id')
  update(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateChildDto) {
    return this.children.update((req.user as TokenPayload).sub, id, dto);
  }

  @Roles('PARENT') @Delete(':id')
  remove(@Req() req: any, @Param('id') id: string) { return this.children.remove((req.user as TokenPayload).sub, id); }

  /** Parent selects a child profile -> receives a child-scoped access token (role CHILD). */
  @Roles('PARENT') @Throttle('children-select', 60, 60) @Post(':id/select')
  async select(@Req() req: any, @Param('id') id: string, @Res({ passthrough: true }) res: any) {
    const user = req.user as TokenPayload;
    const child = await this.children.assertParentOwnsChild(user.sub, id);
    const tokens = await this.auth.issueTokens(user.sub, user.email, 'CHILD', child.displayName, id, req.headers?.['user-agent']);
    const names = cookieNamesForRole('CHILD');
    const secure = cookieSecure();
    res.cookie(names.access, tokens.accessToken, { httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: 15 * 60 * 1000 });
    res.cookie(names.refresh, tokens.refreshToken, {
      httpOnly: true, secure, sameSite: 'lax', path: '/api/v1/auth',
      maxAge: Number(process.env.JWT_REFRESH_EXPIRES_DAYS ?? 7) * 86_400_000,
    });
    const isWeb = Boolean(req.headers?.['x-bobby-client']);
    const base: any = isWeb
      ? { tokenType: tokens.tokenType, expiresIn: tokens.expiresIn, user: tokens.user }
      : tokens;
    return { ...base, child: { id: child.id, displayName: child.displayName, avatarEmoji: child.avatarEmoji } };
  }

  /** Clear the child-scoped web session (cookies + child refresh token only, preserving parent session). */
  @Roles('PARENT', 'CHILD') @Post(':id/switch')
  async switchChild(@Req() req: any, @Param('id') id: string, @Res({ passthrough: true }) res: any) {
    const user = req.user as TokenPayload;
    await this.children.assertChildAccess(user, id);
    const names = cookieNamesForRole('CHILD');
    const childRefresh = req.cookies?.[names.refresh];
    res.clearCookie(names.access, { path: '/' });
    res.clearCookie(names.refresh, { path: '/api/v1/auth' });
    if (childRefresh) {
      await this.auth.logout(childRefresh).catch(() => undefined);
    }
    return { switched: true };
  }
}
