import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TransactionsModule } from './transactions/transactions.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { BudgetsModule } from './budgets/budgets.module';
import { AiModule } from './ai/ai.module';
import { User } from './users/user.entity';
import { Transaction } from './transactions/transaction.entity';
import { Budget } from './budgets/budget.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: process.env.DB_PATH || 'ledger.sqlite',
      entities: [User, Transaction, Budget],
      synchronize: true, 
    }),
    AuthModule,
    UsersModule,
    TransactionsModule,
    AnalyticsModule,
    BudgetsModule,
    AiModule,
  ],
})
export class AppModule {}