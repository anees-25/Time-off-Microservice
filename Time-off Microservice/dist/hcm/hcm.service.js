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
Object.defineProperty(exports, "__esModule", { value: true });
exports.HcmService = void 0;
const axios_1 = require("@nestjs/axios");
const common_1 = require("@nestjs/common");
const rxjs_1 = require("rxjs");
let HcmService = class HcmService {
    httpService;
    baseUrl = 'http://localhost:3000/mock-hcm';
    maxRetries = 3;
    constructor(httpService) {
        this.httpService = httpService;
    }
    async syncBalance(employeeId, locationId) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.get(`${this.baseUrl}/balance`, {
                params: { employeeId, locationId },
            }));
            return {
                success: true,
                data: response.data,
            };
        }
        catch (error) {
            return {
                success: false,
                error: this.formatUpstreamError(error),
            };
        }
    }
    async requestTimeOffInHcm(employeeId, locationId, days) {
        let lastError;
        for (let attempt = 1; attempt <= this.maxRetries; attempt += 1) {
            try {
                const response = await (0, rxjs_1.firstValueFrom)(this.httpService.post(`${this.baseUrl}/deduct`, {
                    employeeId,
                    locationId,
                    days,
                }));
                const payload = response.data;
                if (payload?.success === true) {
                    return {
                        success: true,
                        data: payload,
                        attempt,
                    };
                }
                lastError = new Error(payload?.message ?? 'Upstream rejected deduction request');
            }
            catch (error) {
                lastError = error;
            }
        }
        return {
            success: false,
            error: this.formatUpstreamError(lastError),
        };
    }
    async processBatchUpdate(balances) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.post(`${this.baseUrl}/batch`, {
                balances,
            }));
            return {
                success: true,
                data: response.data,
            };
        }
        catch (error) {
            return {
                success: false,
                error: this.formatUpstreamError(error),
            };
        }
    }
    formatUpstreamError(error) {
        const axiosError = error;
        return {
            source: 'mock-hcm',
            message: axiosError?.response?.data?.message ??
                axiosError?.message ??
                'Unknown upstream error',
            statusCode: axiosError?.response?.status ?? 502,
        };
    }
    async getEmployeeBalance(employeeId, locationId) {
        const result = await this.syncBalance(employeeId, locationId);
        if (!result.success) {
            return null;
        }
        return {
            ...result.data,
            employeeId,
            locationId,
            fetchedAt: new Date(),
        };
    }
};
exports.HcmService = HcmService;
exports.HcmService = HcmService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService])
], HcmService);
//# sourceMappingURL=hcm.service.js.map