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
exports.TimeOffController = void 0;
const common_1 = require("@nestjs/common");
const batch_sync_dto_1 = require("./dto/batch-sync.dto");
const get_balance_dto_1 = require("./dto/get-balance.dto");
const request_time_off_dto_1 = require("./dto/request-time-off.dto");
const time_off_service_1 = require("./time-off.service");
let TimeOffController = class TimeOffController {
    timeOffService;
    constructor(timeOffService) {
        this.timeOffService = timeOffService;
    }
    getBalance(query) {
        return this.timeOffService.getBalance(query.employeeId, query.locationId);
    }
    requestTimeOff(payload) {
        return this.timeOffService.requestTimeOff(payload.employeeId, payload.locationId, payload.days);
    }
    processBatchSync(payload) {
        return this.timeOffService.processBatchUpdate(payload.balances);
    }
};
exports.TimeOffController = TimeOffController;
__decorate([
    (0, common_1.Get)('balance'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [get_balance_dto_1.GetBalanceDto]),
    __metadata("design:returntype", void 0)
], TimeOffController.prototype, "getBalance", null);
__decorate([
    (0, common_1.Post)('request'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [request_time_off_dto_1.RequestTimeOffDto]),
    __metadata("design:returntype", void 0)
], TimeOffController.prototype, "requestTimeOff", null);
__decorate([
    (0, common_1.Post)('webhook/batch'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [batch_sync_dto_1.BatchSyncDto]),
    __metadata("design:returntype", void 0)
], TimeOffController.prototype, "processBatchSync", null);
exports.TimeOffController = TimeOffController = __decorate([
    (0, common_1.Controller)('time-off'),
    __metadata("design:paramtypes", [time_off_service_1.TimeOffService])
], TimeOffController);
//# sourceMappingURL=time-off.controller.js.map