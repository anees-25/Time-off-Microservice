import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { MockBalanceQueryDto } from './dto/mock-balance-query.dto';
import { MockBatchRequestDto } from './dto/mock-batch-request.dto';
import { MockDeductRequestDto } from './dto/mock-deduct-request.dto';

@Controller('mock-hcm')
export class MockHcmController {
  private readonly failureRate = 0.2;

  @Get('health')
  healthCheck() {
    return {
      status: 'ok',
      system: 'mock-hcm',
    };
  }

  @Get('balance')
  getBalance(@Query() query: MockBalanceQueryDto) {
    return {
      employeeId: query.employeeId,
      locationId: query.locationId,
      balance: 10,
      source: 'mock-hcm',
      fetchedAt: new Date().toISOString(),
    };
  }

  @Post('deduct')
  deduct(@Body() body: MockDeductRequestDto) {
    const shouldFail = Math.random() < this.failureRate;
    if (shouldFail) {
      return {
        success: false,
        message: 'Temporary upstream failure in mock HCM',
        employeeId: body.employeeId,
        locationId: body.locationId,
      };
    }

    const unreliableSuccess = Math.random() < 0.5;
    if (unreliableSuccess) {
      return {
        success: true,
        message: 'Deduction accepted (no strict balance validation performed)',
        employeeId: body.employeeId,
        locationId: body.locationId,
        days: body.days,
      };
    }

    const assumedCurrentBalance = 10;
    const remainingBalance = assumedCurrentBalance - Number(body.days ?? 0);
    return {
      success: remainingBalance >= 0,
      message: remainingBalance >= 0 ? 'Deduction completed' : 'Insufficient balance',
      employeeId: body.employeeId,
      locationId: body.locationId,
      days: body.days,
      remainingBalance,
    };
  }

  @Post('batch')
  batchUpdate(@Body() body: MockBatchRequestDto) {
    const balances = Array.isArray(body?.balances) ? body.balances : [];
    return {
      success: true,
      receivedCount: balances.length,
      processedAt: new Date().toISOString(),
    };
  }
}
