export class MockBatchBalanceItemDto {
  employeeId: string;
  locationId: string;
  balance: number;
  lastSyncedAt?: string;
}

export class MockBatchRequestDto {
  balances: MockBatchBalanceItemDto[];
}
