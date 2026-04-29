import { BatchSyncDto } from './dto/batch-sync.dto';
import { GetBalanceDto } from './dto/get-balance.dto';
import { RequestTimeOffDto } from './dto/request-time-off.dto';
import { TimeOffService } from './time-off.service';
export declare class TimeOffController {
    private readonly timeOffService;
    constructor(timeOffService: TimeOffService);
    getBalance(query: GetBalanceDto): Promise<import("./time-off-balance.entity").TimeOffBalance>;
    requestTimeOff(payload: RequestTimeOffDto): Promise<{
        success: boolean;
        message: string;
        balance: import("./time-off-balance.entity").TimeOffBalance;
    }>;
    processBatchSync(payload: BatchSyncDto): Promise<{
        success: boolean;
        processed: number;
    }>;
}
