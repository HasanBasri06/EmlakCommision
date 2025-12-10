import { Test, TestingModule } from '@nestjs/testing';
import { TransactionsService } from './transactions.service';
import { getModelToken } from '@nestjs/mongoose';
import { Transaction } from './schemas/transaction.schema';

describe('TransactionsService - Commission Calculation', () => {
  let service: TransactionsService;

  const mockTransactionModel = {
    findById: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionsService,
        {
          provide: getModelToken(Transaction.name),
          useValue: mockTransactionModel,
        },
      ],
    }).compile();

    service = module.get<TransactionsService>(TransactionsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return 50% commission when both agents are the same', async () => {
    const mockTx = {
      _id: '1',
      amount: 1000,
      listingAgentId: 'agent-x',
      sellingAgentId: 'agent-x',
    };

    mockTransactionModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(mockTx),
    });

    const result = await service.getCommission('1');

    expect(result.commission).toBe(500);
  });

  it('should return 12.5% (0.125) when agents are different', async () => {
    const mockTx = {
      _id: '2',
      amount: 2000,
      listingAgentId: 'agent-a',
      sellingAgentId: 'agent-b',
    };

    mockTransactionModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(mockTx),
    });

    const result = await service.getCommission('2');

    expect(result.commission).toBe(250);
  });

  it('should return null if transaction not found', async () => {
    mockTransactionModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue(null),
    });

    const result = await service.getCommission('999');

    expect(result).toEqual({
      transactionId: '999',
      commission: null,
      amount: null,
    });
  });
});
