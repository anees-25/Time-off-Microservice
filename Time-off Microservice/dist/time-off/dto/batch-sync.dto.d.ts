export declare class BatchSyncBalanceDto {
    employeeId: string;
    locationId: string;
    balance: number;
    lastSyncedAt?: string;
}
export declare class BatchSyncDto {
    balances: BatchSyncBalanceDto[];
}
