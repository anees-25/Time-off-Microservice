export declare class MockBatchBalanceItemDto {
    employeeId: string;
    locationId: string;
    balance: number;
    lastSyncedAt?: string;
}
export declare class MockBatchRequestDto {
    balances: MockBatchBalanceItemDto[];
}
