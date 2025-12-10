import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Transaction, TransactionDocument } from './schemas/transaction.schema';
import { CreateTransactionDto } from './dtos/create-transaction.dto';
import { UpdateStageDto } from './dtos/update-stage.dto';
import { TransactionStage } from '../common/enums/transaction-stage.enum';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectModel(Transaction.name)
    private transactionModel: Model<TransactionDocument>,
  ) { }

  async create(dto: CreateTransactionDto) {
    const transaction = new this.transactionModel(dto);
    return transaction.save();
  }

  async updateStage(id: string, dto: UpdateStageDto) {
    const transaction = await this.transactionModel.findById(id);

    if (!transaction) throw new BadRequestException('Transaction not found');

    const validTransitions = {
      agreement: ['earnest_money'],
      earnest_money: ['title_deed'],
      title_deed: ['completed'],
      completed: [],
    };

    const allowed = validTransitions[transaction.stage] || [];
    if (!allowed.includes(dto.stage)) {
      throw new BadRequestException(`Invalid transition from ${transaction.stage} to ${dto.stage}`);
    }

    transaction.stage = dto.stage;

    if (dto.stage === TransactionStage.COMPLETED) {
      transaction.breakdown = this.computeCommission(transaction);
    }

    return transaction.save();
  }

  computeCommission(t: Transaction) {
    const agencyShare = Math.round(t.totalServiceFee * 0.5);
    const agentsShare = t.totalServiceFee - agencyShare;

    if (t.listingAgentId === t.sellingAgentId) {
      return {
        agency: agencyShare,
        agents: [
          {
            agentId: t.listingAgentId,
            amount: agentsShare,
            role: 'listing/selling',
          },
        ],
      };
    }

    const split = Math.round(agentsShare / 2);
    return {
      agency: agencyShare,
      agents: [
        {
          agentId: t.listingAgentId,
          amount: split,
          role: 'listing',
        },
        {
          agentId: t.sellingAgentId,
          amount: agentsShare - split,
          role: 'selling',
        },
      ],
    };
  }

  async findAll() {
    return this.transactionModel.find().lean();
  }

  async calculateCommission(id: string) {
    const transaction = await this.transactionModel.findById(id);

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    const amount = transaction.amount;
    const listing = transaction.listingAgentId;
    const selling = transaction.sellingAgentId;

    const agentCommission = amount * 0.5;

    let breakdown: any = {
      transactionId: id,
      amount,
      agentCommission,
    };

    if (listing === selling) {
      breakdown.listingAgent = {
        agentId: listing,
        role: "listing_and_selling",
        payout: agentCommission
      };
    }

    else {
      const each = agentCommission * 0.5;

      breakdown.listingAgent = {
        agentId: listing,
        role: "listing",
        payout: each
      };

      breakdown.sellingAgent = {
        agentId: selling,
        role: "selling",
        payout: each
      };
    }

    return breakdown;
  }

  async getCommission(transactionId: string) {
    const transaction = await this.transactionModel.findById(transactionId).exec();

    if (!transaction) {
      return {
        transactionId,
        amount: null,
        commission: null,
      };
    }

    const amount = transaction.amount;

    let commissionRate = 0;

    if (transaction.listingAgentId === transaction.sellingAgentId) {
      commissionRate = 0.50;
    } else {
      commissionRate = 0.50 * 0.25;
    }

    const commission = amount * commissionRate;

    return {
      transactionId,
      amount,
      commission,
    };
  }
}