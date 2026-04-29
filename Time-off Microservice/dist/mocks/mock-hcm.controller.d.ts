import { MockBalanceQueryDto } from './dto/mock-balance-query.dto';
import { MockBatchRequestDto } from './dto/mock-batch-request.dto';
import { MockDeductRequestDto } from './dto/mock-deduct-request.dto';
export declare class MockHcmController {
    private readonly failureRate;
    healthCheck(): {
        status: string;
        system: string;
    };
    getBalance(query: MockBalanceQueryDto): {
        employeeId: string;
        locationId: string;
        balance: number;
        source: string;
        fetchedAt: string;
    };
    deduct(body: MockDeductRequestDto): {
        success: boolean;
        message: string;
        employeeId: string;
        locationId: string;
        days?: undefined;
        remainingBalance?: undefined;
    } | {
        success: boolean;
        message: string;
        employeeId: string;
        locationId: string;
        days: number;
        remainingBalance?: undefined;
    } | {
        success: boolean;
        message: string;
        employeeId: string;
        locationId: string;
        days: number;
        remainingBalance: number;
    };
    batchUpdate(body: MockBatchRequestDto): {
        success: boolean;
        receivedCount: number;
        processedAt: string;
    };
}
