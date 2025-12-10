import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { TransactionStage } from '../../common/enums/transaction-stage.enum';

export type TransactionDocument = Transaction & Document;

@Schema({ timestamps: true })
export class Transaction {
  @Prop({ required: true })
  propertyId: string;

  @Prop({ required: true })
  listingAgentId: string;

  @Prop({ required: true })
  sellingAgentId: string;

  @Prop({ required: true })
  totalServiceFee: number;

  @Prop({ required: true })
  amount: number;

  @Prop({
    type: String,
    enum: Object.values(TransactionStage),
    default: TransactionStage.AGREEMENT,
  })
  stage: TransactionStage;

  @Prop({ type: Object, required: false })
  breakdown?: any;
}

export const TransactionSchema = SchemaFactory.createForClass(Transaction);