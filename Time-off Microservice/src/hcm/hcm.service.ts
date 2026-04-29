import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { AxiosError } from 'axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class HcmService {
  private readonly baseUrl = 'http://localhost:3000/mock-hcm';
  private readonly maxRetries = 3;

  constructor(private readonly httpService: HttpService) {}

  async syncBalance(employeeId: string, locationId: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/balance`, {
          params: { employeeId, locationId },
        }),
      );

      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        error: this.formatUpstreamError(error),
      };
    }
  }

  async requestTimeOffInHcm(
    employeeId: string,
    locationId: string,
    days: number,
  ) {
    let lastError: unknown;

    for (let attempt = 1; attempt <= this.maxRetries; attempt += 1) {
      try {
        const response = await firstValueFrom(
          this.httpService.post(`${this.baseUrl}/deduct`, {
            employeeId,
            locationId,
            days,
          }),
        );

        const payload = response.data;
        if (payload?.success === true) {
          return {
            success: true,
            data: payload,
            attempt,
          };
        }

        lastError = new Error(
          payload?.message ?? 'Upstream rejected deduction request',
        );
      } catch (error) {
        lastError = error;
      }
    }

    return {
      success: false,
      error: this.formatUpstreamError(lastError),
    };
  }

  async processBatchUpdate(
    balances: Array<{
      employeeId: string;
      locationId: string;
      balance: number;
      lastSyncedAt?: string;
    }>,
  ) {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.baseUrl}/batch`, {
          balances,
        }),
      );

      // Ready point: next phase can persist this payload into SQLite.
      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      return {
        success: false,
        error: this.formatUpstreamError(error),
      };
    }
  }

  private formatUpstreamError(error: unknown) {
    const axiosError = error as AxiosError<{ message?: string }>;
    return {
      source: 'mock-hcm',
      message:
        axiosError?.response?.data?.message ??
        axiosError?.message ??
        'Unknown upstream error',
      statusCode: axiosError?.response?.status ?? 502,
    };
  }

  async getEmployeeBalance(employeeId: string, locationId: string) {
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
}
