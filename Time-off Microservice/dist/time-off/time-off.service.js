"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TimeOffService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const hcm_service_1 = require("../hcm/hcm.service");
const time_off_balance_entity_1 = require("./time-off-balance.entity");
let TimeOffService = class TimeOffService {
    timeOffBalanceRepository;
    hcmService;
    dataSource;
    cacheTtlMs = 60 * 60 * 1000;
    constructor(timeOffBalanceRepository, hcmService, dataSource) {
        this.timeOffBalanceRepository = timeOffBalanceRepository;
        this.hcmService = hcmService;
        this.dataSource = dataSource;
    }
    async getBalance(employeeId, locationId) {
        const localRecord = await this.timeOffBalanceRepository.findOne({
            where: { employeeId, locationId },
        });
        const needsSync = !localRecord ||
            !localRecord.lastSyncedAt ||
            this.isOlderThanOneHour(localRecord.lastSyncedAt);
        if (!needsSync) {
            return localRecord;
        }
        const synced = await this.hcmService.syncBalance(employeeId, locationId);
        if (!synced.success) {
            throw new common_1.BadGatewayException({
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
    async requestTimeOff(employeeId, locationId, days) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            let localRecord = await queryRunner.manager.findOne(time_off_balance_entity_1.TimeOffBalance, {
                where: { employeeId, locationId },
            });
            const mustRefresh = !localRecord ||
                !localRecord.lastSyncedAt ||
                this.isOlderThanOneHour(localRecord.lastSyncedAt);
            if (mustRefresh) {
                const synced = await this.hcmService.syncBalance(employeeId, locationId);
                if (!synced.success) {
                    throw new common_1.BadGatewayException({
                        message: 'Unable to validate balance with HCM',
                        upstream: synced.error,
                    });
                }
                localRecord = await queryRunner.manager.save(time_off_balance_entity_1.TimeOffBalance, {
                    ...(localRecord ?? {}),
                    employeeId,
                    locationId,
                    balance: Number(synced.data?.balance ?? 0),
                    lastSyncedAt: new Date(),
                });
            }
            if (!localRecord) {
                throw new common_1.NotFoundException('Balance record not found');
            }
            if (localRecord.balance < days) {
                throw new common_1.BadRequestException('Insufficient local balance');
            }
            const hcmResult = await this.hcmService.requestTimeOffInHcm(employeeId, locationId, days);
            if (!hcmResult.success) {
                throw new common_1.BadGatewayException({
                    message: 'HCM deduction failed',
                    upstream: hcmResult.error,
                });
            }
            localRecord.balance = Number(localRecord.balance) - Number(days);
            localRecord.lastSyncedAt = new Date();
            const updated = await queryRunner.manager.save(time_off_balance_entity_1.TimeOffBalance, localRecord);
            await queryRunner.commitTransaction();
            return {
                success: true,
                message: 'Time-off request approved',
                balance: updated,
            };
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    async processBatchUpdate(balances) {
        return this.executeInTransaction(async (queryRunner) => {
            const updatedRecords = [];
            for (const item of balances) {
                const existing = await queryRunner.manager.findOne(time_off_balance_entity_1.TimeOffBalance, {
                    where: {
                        employeeId: item.employeeId,
                        locationId: item.locationId,
                    },
                });
                const saved = await queryRunner.manager.save(time_off_balance_entity_1.TimeOffBalance, {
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
    async executeInTransaction(operation) {
        const queryRunner = this.dataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();
        try {
            const result = await operation(queryRunner);
            await queryRunner.commitTransaction();
            return result;
        }
        catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        }
        finally {
            await queryRunner.release();
        }
    }
    isOlderThanOneHour(timestamp) {
        return Date.now() - new Date(timestamp).getTime() > this.cacheTtlMs;
    }
};
exports.TimeOffService = TimeOffService;
exports.TimeOffService = TimeOffService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(time_off_balance_entity_1.TimeOffBalance)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        hcm_service_1.HcmService,
        typeorm_2.DataSource])
], TimeOffService);
//# sourceMappingURL=time-off.service.js.map