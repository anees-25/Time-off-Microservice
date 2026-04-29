import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { HcmService } from '../hcm/hcm.service';
import { BatchSyncBalanceDto } from './dto/batch-sync.dto';
import { TimeOffBalance } from './time-off-balance.entity';

@Injectable()
export class TimeOffService {
  private readonly cacheTtlMs = 60 * 60 * 1000;

  constructor(
    @InjectRepository(TimeOffBalance)
    private readonly timeOffBalanceRepository: Repository<TimeOffBalance>,
    private readonly hcmService: HcmService,
    private readonly dataSource: DataSource,
  ) {}

  async getBalance(employeeId: string, locationId: string) {
    const localRecord = await this.timeOffBalanceRepository.findOne({
      where: { employeeId, locationId },
    });

    const needsSync =
      !localRecord ||
      !localRecord.lastSyncedAt ||
      this.isOlderThanOneHour(localRecord.lastSyncedAt);

    if (!needsSync) {
      return localRecord;
    }

    const synced = await this.hcmService.syncBalance(employeeId, locationId);
    if (!synced.success) {
      throw new BadGatewayException({
        message: 'Failed to sync balance from HCM',
        upstream: synced.error,
      });
    }

    const saved = await this.timeOffBalanceRepository.save({
      ...(localRecord ?? {}),
      employeeId,
      locationId,
      balance: Number(synced.data?.balance ?? 0),
      lastSyncedAt: new Date(),
    });

    return saved;
  }

  async requestTimeOff(employeeId: string, locationId: string, days: number) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      let localRecord = await queryRunner.manager.findOne(TimeOffBalance, {
        where: { employeeId, locationId },
      });

      const mustRefresh =
        !localRecord ||
        !localRecord.lastSyncedAt ||
        this.isOlderThanOneHour(localRecord.lastSyncedAt);

      if (mustRefresh) {
        const synced = await this.hcmService.syncBalance(employeeId, locationId);
        if (!synced.success) {
          throw new BadGatewayException({
            message: 'Unable to validate balance with HCM',
            upstream: synced.error,
          });
        }

        localRecord = await queryRunner.manager.save(TimeOffBalance, {
          ...(localRecord ?? {}),
          employeeId,
          locationId,
          balance: Number(synced.data?.balance ?? 0),
          lastSyncedAt: new Date(),
        });
      }

      if (!localRecord) {
        throw new NotFoundException('Balance record not found');
      }

      if (localRecord.balance < days) {
        throw new BadRequestException('Insufficient local balance');
      }

      const hcmResult = await this.hcmService.requestTimeOffInHcm(
        employeeId,
        locationId,
        days,
      );
      if (!hcmResult.success) {
        throw new BadGatewayException({
          message: 'HCM deduction failed',
          upstream: hcmResult.error,
        });
      }

      localRecord.balance = Number(localRecord.balance) - Number(days);
      localRecord.lastSyncedAt = new Date();
      const updated = await queryRunner.manager.save(TimeOffBalance, localRecord);

      await queryRunner.commitTransaction();

      return {
        success: true,
        message: 'Time-off request approved',
        balance: updated,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async processBatchUpdate(balances: BatchSyncBalanceDto[]) {
    return this.executeInTransaction(async (queryRunner) => {
      const updatedRecords: TimeOffBalance[] = [];

      for (const item of balances) {
        const existing = await queryRunner.manager.findOne(TimeOffBalance, {
          where: {
            employeeId: item.employeeId,
            locationId: item.locationId,
          },
        });

        const saved = await queryRunner.manager.save(TimeOffBalance, {
          ...(existing ?? {}),
          employeeId: item.employeeId,
          locationId: item.locationId,
          balance: Number(item.balance),
          lastSyncedAt: item.lastSyncedAt ? new Date(item.lastSyncedAt) : new Date(),
        });
        updatedRecords.push(saved);
      }

      return {
        success: true,
        processed: updatedRecords.length,
      };
    });
  }

  private async executeInTransaction<T>(
    operation: (queryRunner: QueryRunner) => Promise<T>,
  ): Promise<T> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const result = await operation(queryRunner);
      await queryRunner.commitTransaction();
      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  private isOlderThanOneHour(timestamp: Date): boolean {
    return Date.now() - new Date(timestamp).getTime() > this.cacheTtlMs;
  }
}
