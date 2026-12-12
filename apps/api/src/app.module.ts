import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { InfraModule } from './common/infra.module';
import { ModerationModule } from './moderation/moderation.module';
import { RewardsModule } from './rewards/rewards.module';
import { JwtAuthGuard, RolesGuard } from './common/security';
import { ThrottleGuard } from './common/throttle.guard';
import { JwtModule } from '@nestjs/jwt';
import { AuthModule } from './auth/auth.module';
import { ChildrenModule } from './children/children.module';
import { ContentModule } from './content/content.module';
import { QuizzesModule } from './quizzes/quizzes.module';
import { GamesModule } from './games/games.module';
import { AiModule } from './ai/ai.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { UsersModule } from './users/users.module';
import { AdminModule } from './admin/admin.module';
import { HealthModule } from './health/health.module';
import { UploadsModule } from './uploads/uploads.module';

@Module({
  imports: [
    PrismaModule,
    InfraModule,
    ModerationModule,
    RewardsModule,
    JwtModule.register({ global: true }),
    AuthModule,
    ChildrenModule,
    ContentModule,
    QuizzesModule,
    GamesModule,
    AiModule,
    DashboardModule,
    UsersModule,
    AdminModule,
    UploadsModule,
    HealthModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: ThrottleGuard },
  ],
})
export class AppModule {}
