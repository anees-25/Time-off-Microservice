import { DataSource, Repository } from 'typeorm';
import { HcmService } from '../hcm/hcm.service';
import { BatchSyncBalanceDto } from './dto/batch-sync.dto';
import { TimeOffBalance } from './time-off-balance.entity';
export declare class TimeOffService {
    private readonly timeOffBalanceRepository;
    private readonly hcmService;
    private readonly dataSource;
    private readonly cacheTtlMs;
    constructor(timeOffBalanceRepository: Repository<TimeOffBalance>, hcmService: HcmService, dataSource: DataSource);
    getBalance(employeeId: string, locationId: string): Promise<TimeOffBalance>;
    requestTimeOff(employeeId: string, locationId: string, days: number): Promise<{
        success: boolean;
        message: string;
        balance: TimeOffBalance;
    }>;
    processBatchUpdate(balances: BatchSyncBalanceDto[]): Promise<{
        success: boolean;
        processed: number;
    }>;
    private executeInTransaction;
    private isOlderThanOneHour;
}
