import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';

import { AuthModule } from './auth/auth.module';
import { EmailModule } from './email/email.module';
import { SectionsModule } from './sections/sections.module';
import { UsersModule } from './users/users.module';
import { ItemModule } from './item/item.module';
import { CourseModule } from './course/course.module';
import { QuestionModule } from './question/question.module';
import { User } from './models/user.model';
import { Otp } from './models/otp.model';
import { Item } from './models/item.model';
import { Section } from './models/section.model';
import { Course } from './models/course.model';
import { Question } from './models/question.model';
import { ActivityStreakInterceptor } from './common/interceptors/activity-streak.interceptor';
import { Response } from './models/response.model';
import { Revision } from './models/revision.model';
import { RevisionQuestion } from './models/revision-question.model';
import { GameSession } from './models/game-session.model';
import { GamePlayer } from './models/game-player.model';
import { PlayerAnswer } from './models/player-answer.model';
import { GameModule } from './game/game.module';
import { RevisionModule } from './revision/revision.module';
import { PrivacyModule } from './privacy/privacy.module';
import { createDatabaseOptions } from './common/database-connection';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // Host runs use `.env`. Docker Compose injects `.env.development` or
      // `.env.production` into process.env, which takes precedence over files.
      envFilePath:
        process.env.NODE_ENV === 'production'
          ? ['.env.production', '.env']
          : ['.env'],
    }),
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => [
        {
          ttl: configService.get<number>('THROTTLE_TTL', 60000),
          limit: configService.get<number>('THROTTLE_LIMIT', 100),
        },
      ],
      inject: [ConfigService],
    }),
    SequelizeModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) =>
        createDatabaseOptions(configService),
      inject: [ConfigService],
    }),
    SequelizeModule.forFeature([
      User,
      Otp,
      Item,
      Section,
      Course,
      Question,
      Response,
      Revision,
      RevisionQuestion,
      GameSession,
      GamePlayer,
      PlayerAnswer,
    ]),
    EmailModule,
    AuthModule,
    SectionsModule,
    UsersModule,
    ItemModule,
    GameModule,
    CourseModule,
    QuestionModule,
    RevisionModule,
    PrivacyModule,
  ],
  controllers: [],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ActivityStreakInterceptor,
    },
  ],
})
export class AppModule {}
