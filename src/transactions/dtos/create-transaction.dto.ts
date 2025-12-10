import { IsNumber, IsString } from 'class-validator';

export class CreateTransactionDto {
  @IsString()
  propertyId: string;

  @IsString()
  listingAgentId: string;

  @IsString()
  sellingAgentId: string;

  @IsNumber()
  totalServiceFee: number;

  @IsNumber()
  amount: number;
}