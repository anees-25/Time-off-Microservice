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
exports.MockHcmController = void 0;
const common_1 = require("@nestjs/common");
const mock_balance_query_dto_1 = require("./dto/mock-balance-query.dto");
const mock_batch_request_dto_1 = require("./dto/mock-batch-request.dto");
const mock_deduct_request_dto_1 = require("./dto/mock-deduct-request.dto");
let MockHcmController = class MockHcmController {
    failureRate = 0.2;
    healthCheck() {
        return {
            status: 'ok',
            system: 'mock-hcm',
        };
    }
    getBalance(query) {
        return {
            employeeId: query.employeeId,
            locationId: query.locationId,
            balance: 10,
            source: 'mock-hcm',
            fetchedAt: new Date().toISOString(),
        };
    }
    deduct(body) {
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
    batchUpdate(body) {
        const balances = Array.isArray(body?.balances) ? body.balances : [];
        return {
            success: true,
            receivedCount: balances.length,
            processedAt: new Date().toISOString(),
        };
    }
};
exports.MockHcmController = MockHcmController;
__decorate([
    (0, common_1.Get)('health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], MockHcmController.prototype, "healthCheck", null);
__decorate([
    (0, common_1.Get)('balance'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [mock_balance_query_dto_1.MockBalanceQueryDto]),
    __metadata("design:returntype", void 0)
], MockHcmController.prototype, "getBalance", null);
__decorate([
    (0, common_1.Post)('deduct'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [mock_deduct_request_dto_1.MockDeductRequestDto]),
    __metadata("design:returntype", void 0)
], MockHcmController.prototype, "deduct", null);
__decorate([
    (0, common_1.Post)('batch'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [mock_batch_request_dto_1.MockBatchRequestDto]),
    __metadata("design:returntype", void 0)
], MockHcmController.prototype, "batchUpdate", null);
exports.MockHcmController = MockHcmController = __decorate([
    (0, common_1.Controller)('mock-hcm')
], MockHcmController);
//# sourceMappingURL=mock-hcm.controller.js.map