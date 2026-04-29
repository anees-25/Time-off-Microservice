import { Test, TestingModule } from '@nestjs/testing';
import { HttpService } from '@nestjs/axios';
import { AxiosError } from 'axios';
import { of, throwError } from 'rxjs';
import { HcmService } from './hcm.service';

describe('HcmService', () => {
  let service: HcmService;
  let httpService: { get: jest.Mock; post: jest.Mock };

  beforeEach(async () => {
    httpService = {
      get: jest.fn(),
      post: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HcmService,
        {
          provide: HttpService,
          useValue: httpService,
        },
      ],
    }).compile();

    service = module.get<HcmService>(HcmService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('syncBalance returns success with upstream payload', async () => {
    httpService.get.mockReturnValue(
      of({
        data: {
          employeeId: 'E001',
          locationId: 'LHR',
          balance: 10,
        },
      }),
    );

    const result = await service.syncBalance('E001', 'LHR');

    expect(result).toEqual({
      success: true,
      data: {
        employeeId: 'E001',
        locationId: 'LHR',
        balance: 10,
      },
    });
    expect(httpService.get).toHaveBeenCalledTimes(1);
  });

  it('requestTimeOffInHcm formats upstream failure after retries', async () => {
    const axiosError = {
      message: 'Request failed with status code 503',
      response: {
        status: 503,
        data: { message: 'Temporary upstream failure in mock HCM' },
      },
    } as AxiosError<{ message: string }>;

    httpService.post.mockReturnValue(throwError(() => axiosError));

    const result = await service.requestTimeOffInHcm('E001', 'LHR', 2);

    expect(httpService.post).toHaveBeenCalledTimes(3);
    expect(result.success).toBe(false);
    expect(result.error).toEqual({
      source: 'mock-hcm',
      message: 'Temporary upstream failure in mock HCM',
      statusCode: 503,
    });
  });
});
