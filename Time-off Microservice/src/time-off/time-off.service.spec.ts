import { Test, TestingModule } from '@nestjs/testing';
import { BadGatewayException, BadRequestException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { HcmService } from '../hcm/hcm.service';
import { TimeOffService } from './time-off.service';
import { TimeOffBalance } from './time-off-balance.entity';

describe('TimeOffService', () => {
  let service: TimeOffService;
  let repository: jest.Mocked<Repository<TimeOffBalance>>;
  let hcmService: {
    syncBalance: jest.Mock;
    requestTimeOffInHcm: jest.Mock;
  };
  let queryRunner: {
    connect: jest.Mock;
    startTransaction: jest.Mock;
    commitTransaction: jest.Mock;
    rollbackTransaction: jest.Mock;
    release: jest.Mock;
    manager: {
      findOne: jest.Mock;
      save: jest.Mock;
    };
  };
  let dataSource: { createQueryRunner: jest.Mock };

  beforeEach(async () => {
    repository = {
      findOne: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<Repository<TimeOffBalance>>;

    hcmService = {
      syncBalance: jest.fn(),
      requestTimeOffInHcm: jest.fn(),
    };

    queryRunner = {
      connect: jest.fn().mockResolvedValue(undefined),
      startTransaction: jest.fn().mockResolvedValue(undefined),
      commitTransaction: jest.fn().mockResolvedValue(undefined),
      rollbackTransaction: jest.fn().mockResolvedValue(undefined),
      release: jest.fn().mockResolvedValue(undefined),
      manager: {
        findOne: jest.fn(),
        save: jest.fn(),
      },
    };

    dataSource = {
      createQueryRunner: jest.fn().mockReturnValue(queryRunner),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TimeOffService,
        { provide: getRepositoryToken(TimeOffBalance), useValue: repository },
        { provide: HcmService, useValue: hcmService },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    service = module.get<TimeOffService>(TimeOffService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getBalance', () => {
    it('returns local balance when record is fresh', async () => {
      const fresh = {
        employeeId: 'E001',
        locationId: 'LHR',
        balance: 8,
        lastSyncedAt: new Date(),
      } as TimeOffBalance;
      repository.findOne.mockResolvedValue(fresh);

      const result = await service.getBalance('E001', 'LHR');

      expect(result).toBe(fresh);
      expect(hcmService.syncBalance).not.toHaveBeenCalled();
      expect(repository.save).not.toHaveBeenCalled();
    });

    it('calls HcmService.syncBalance when local record is missing', async () => {
      repository.findOne.mockResolvedValue(null);
      hcmService.syncBalance.mockResolvedValue({
        success: true,
        data: { balance: 12 },
      });
      repository.save.mockImplementation(async (input) => input as TimeOffBalance);

      const result = await service.getBalance('E001', 'LHR');

      expect(hcmService.syncBalance).toHaveBeenCalledWith('E001', 'LHR');
      expect(repository.save).toHaveBeenCalledTimes(1);
      expect(result.balance).toBe(12);
    });

    it('calls HcmService.syncBalance when local record is stale', async () => {
      const stale = new Date(Date.now() - 2 * 60 * 60 * 1000);
      repository.findOne.mockResolvedValue({
        id: 'id-1',
        employeeId: 'E001',
        locationId: 'LHR',
        balance: 2,
        lastSyncedAt: stale,
      } as TimeOffBalance);
      hcmService.syncBalance.mockResolvedValue({
        success: true,
        data: { balance: 15 },
      });
      repository.save.mockImplementation(async (input) => input as TimeOffBalance);

      const result = await service.getBalance('E001', 'LHR');

      expect(hcmService.syncBalance).toHaveBeenCalledWith('E001', 'LHR');
      expect(result.balance).toBe(15);
    });
  });

  describe('requestTimeOff', () => {
    it('throws BadRequestException if local balance is insufficient', async () => {
      queryRunner.manager.findOne.mockResolvedValue({
        employeeId: 'E001',
        locationId: 'LHR',
        balance: 1,
        lastSyncedAt: new Date(),
      } as TimeOffBalance);

      await expect(service.requestTimeOff('E001', 'LHR', 2)).rejects.toBeInstanceOf(
        BadRequestException,
      );
      expect(queryRunner.rollbackTransaction).toHaveBeenCalledTimes(1);
      expect(queryRunner.commitTransaction).not.toHaveBeenCalled();
    });

    it('commits transaction and deducts balance when HCM succeeds', async () => {
      const local = {
        employeeId: 'E001',
        locationId: 'LHR',
        balance: 10,
        lastSyncedAt: new Date(),
      } as TimeOffBalance;
      queryRunner.manager.findOne.mockResolvedValue(local);
      queryRunner.manager.save.mockImplementation(async (_, entity) => entity);
      hcmService.requestTimeOffInHcm.mockResolvedValue({ success: true, data: {} });

      const result = await service.requestTimeOff('E001', 'LHR', 3);

      expect(hcmService.requestTimeOffInHcm).toHaveBeenCalledWith('E001', 'LHR', 3);
      expect(result.success).toBe(true);
      expect(result.balance.balance).toBe(7);
      expect(queryRunner.commitTransaction).toHaveBeenCalledTimes(1);
      expect(queryRunner.rollbackTransaction).not.toHaveBeenCalled();
    });

    it('rolls back transaction and throws when HCM deduction fails', async () => {
      queryRunner.manager.findOne.mockResolvedValue({
        employeeId: 'E001',
        locationId: 'LHR',
        balance: 10,
        lastSyncedAt: new Date(),
      } as TimeOffBalance);
      hcmService.requestTimeOffInHcm.mockResolvedValue({
        success: false,
        error: { message: 'temporary failure', statusCode: 503 },
      });

      await expect(service.requestTimeOff('E001', 'LHR', 2)).rejects.toBeInstanceOf(
        BadGatewayException,
      );
      expect(queryRunner.rollbackTransaction).toHaveBeenCalledTimes(1);
      expect(queryRunner.commitTransaction).not.toHaveBeenCalled();
    });
  });

  describe('processBatchUpdate', () => {
    it('upserts multiple balances in a single transaction', async () => {
      queryRunner.manager.findOne
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({
          id: 'existing',
          employeeId: 'E002',
          locationId: 'DXB',
          balance: 8,
          lastSyncedAt: new Date(),
        } as TimeOffBalance);
      queryRunner.manager.save.mockImplementation(async (_, entity) => entity);

      const result = await service.processBatchUpdate([
        { employeeId: 'E001', locationId: 'LHR', balance: 12 },
        { employeeId: 'E002', locationId: 'DXB', balance: 9 },
      ]);

      expect(queryRunner.manager.findOne).toHaveBeenCalledTimes(2);
      expect(queryRunner.manager.save).toHaveBeenCalledTimes(2);
      expect(queryRunner.commitTransaction).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ success: true, processed: 2 });
    });
  });
});
