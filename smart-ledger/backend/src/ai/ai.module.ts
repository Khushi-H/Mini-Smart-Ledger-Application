import { Module } from '@nestjs/common';
import { TransactionsModule } from '../transactions/transactions.module';
import { BudgetsModule } from '../budgets/budgets.module';
import { UsersModule } from '../users/users.module';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';

@Module({
  imports: [TransactionsModule, BudgetsModule, UsersModule],
  providers: [AiService],
  controllers: [AiController],
})
export class AiModule {}