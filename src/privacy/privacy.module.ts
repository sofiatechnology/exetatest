import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { EmailModule } from '../email/email.module';
import { User } from '../models/user.model';
import { PrivacyController } from './privacy.controller';
import { PrivacyService } from './privacy.service';

@Module({
  imports: [EmailModule, SequelizeModule.forFeature([User])],
  controllers: [PrivacyController],
  providers: [PrivacyService],
})
export class PrivacyModule {}
