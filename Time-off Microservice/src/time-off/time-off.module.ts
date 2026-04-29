import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HcmModule } from '../hcm/hcm.module';
import { TimeOffController } from './time-off.controller';
import { TimeOffService } from './time-off.service';
import { TimeOffBalance } from './time-off-balance.entity';

@Module({
  imports: [HttpModule, HcmModule, TypeOrmModule.forFeature([TimeOffBalance])],
  controllers: [TimeOffController],
  providers: [TimeOffService],
})
export class TimeOffModule {}
