import { HttpService } from '@nestjs/axios';
export declare class HcmService {
    private readonly httpService;
    private readonly baseUrl;
    private readonly maxRetries;
    constructor(httpService: HttpService);
    syncBalance(employeeId: string, locationId: string): Promise<{
        success: boolean;
        data: any;
        error?: undefined;
    } | {
        success: boolean;
        error: {
            source: string;
            message: string;
            statusCode: number;
        };
        data?: undefined;
    }>;
    requestTimeOffInHcm(employeeId: string, locationId: string, days: number): Promise<{
        success: boolean;
        data: any;
        attempt: number;
        error?: undefined;
    } | {
        success: boolean;
        error: {
            source: string;
            message: string;
            statusCode: number;
        };
        data?: undefined;
        attempt?: undefined;
    }>;
    processBatchUpdate(balances: Array<{
        employeeId: string;
        locationId: string;
        balance: number;
        lastSyncedAt?: string;
    }>): Promise<{
        success: boolean;
        data: any;
        error?: undefined;
    } | {
        success: boolean;
        error: {
            source: string;
            message: string;
            statusCode: number;
        };
        data?: undefined;
    }>;
    private formatUpstreamError;
    getEmployeeBalance(employeeId: string, locationId: string): Promise<any>;
}
