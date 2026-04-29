import { Test, TestingModule } from '@nestjs/testing';
import { TimeOffController } from './time-off.controller';
import { TimeOffService } from './time-off.service';

describe('TimeOffController', () => {
  let controller: TimeOffController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TimeOffController],
      providers: [
        {
          provide: TimeOffService,
          useValue: {
            getBalance: jest.fn(),
            requestTimeOff: jest.fn(),
            processBatchUpdate: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<TimeOffController>(TimeOffController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
