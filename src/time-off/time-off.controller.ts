import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { BatchSyncDto } from './dto/batch-sync.dto';
import { GetBalanceDto } from './dto/get-balance.dto';
import { RequestTimeOffDto } from './dto/request-time-off.dto';
import { TimeOffService } from './time-off.service';

@Controller('time-off')
export class TimeOffController {
  constructor(private readonly timeOffService: TimeOffService) {}

  @Get('balance')
  getBalance(@Query() query: GetBalanceDto) {
    return this.timeOffService.getBalance(query.employeeId, query.locationId);
  }

  @Post('request')
  requestTimeOff(@Body() payload: RequestTimeOffDto) {
    return this.timeOffService.requestTimeOff(
      payload.employeeId,
      payload.locationId,
      payload.days,
    );
  }

  @Post('webhook/batch')
  processBatchSync(@Body() payload: BatchSyncDto) {
    return this.timeOffService.processBatchUpdate(payload.balances);
  }
}
