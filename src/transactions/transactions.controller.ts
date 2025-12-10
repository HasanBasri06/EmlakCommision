import { Controller, Post, Body, Patch, Param, Get } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './dtos/create-transaction.dto';
import { UpdateStageDto } from './dtos/update-stage.dto';

@Controller('transactions')
export class TransactionsController {
  constructor(private readonly service: TransactionsService) {}

  @Post()
  create(@Body() dto: CreateTransactionDto) {
    return this.service.create(dto);
  }

  @Patch(':id/stage')
  updateStage(@Param('id') id: string, @Body() dto: UpdateStageDto) {
    return this.service.updateStage(id, dto);
  }

  @Get()
  list() {
    return this.service.findAll();
  }

  @Get(':id/commission')
  getCommission(@Param('id') id: string) {
    return this.service.calculateCommission(id);
  }
}