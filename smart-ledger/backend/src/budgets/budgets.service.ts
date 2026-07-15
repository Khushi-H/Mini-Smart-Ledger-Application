import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Budget } from './budget.entity';
import { Transaction } from '../transactions/transaction.entity';
import { UpsertBudgetDto } from './dto/budget.dto';
import { isInMonth } from '../common/date-range.util';

@Injectable()
export class BudgetsService {
  constructor(
    @InjectRepository(Budget) private readonly budgetsRepo: Repository<Budget>,
    @InjectRepository(Transaction) private readonly txRepo: Repository<Transaction>,
  ) {}

  async findAll(userId: string) {
    const [budgets, txs] = await Promise.all([
      this.budgetsRepo.find({ where: { userId }, order: { category: 'ASC' } }),
      this.txRepo.find({ where: { userId } }),
    ]);

    // Bug fix: this used to only check `tx.date >= monthStart`, an
    // open-ended lower bound with no upper bound. That let ANY future-dated
    // transaction (e.g. an Aug expense while viewing while a different
    // month is "current") leak into the current month's budget bar
    // indefinitely. isInMonth() bounds both ends so only transactions that
    // truly belong to the current calendar month/year are ever summed.
    const now = new Date();
    const spentByCategory = new Map<string, number>();
    for (const tx of txs) {
      if (tx.type === 'expense' && isInMonth(tx.date, now)) {
        const key = tx.category.trim().toLowerCase();
        spentByCategory.set(key, (spentByCategory.get(key) || 0) + tx.amount);
      }
    }

    return budgets.map((b) => ({
      id: b.id,
      category: b.category,
      monthlyLimit: b.monthlyLimit,
      spent: Math.round((spentByCategory.get(b.category) || 0) * 100) / 100,
    }));
  }

  async upsert(userId: string, dto: UpsertBudgetDto) {
    const category = dto.category.trim().toLowerCase();
    let budget = await this.budgetsRepo.findOne({ where: { userId, category } });
    if (budget) {
      budget.monthlyLimit = dto.monthlyLimit;
    } else {
      budget = this.budgetsRepo.create({ userId, category, monthlyLimit: dto.monthlyLimit });
    }
    return this.budgetsRepo.save(budget);
  }

  async remove(userId: string, id: string) {
    const budget = await this.budgetsRepo.findOne({ where: { id, userId } });
    if (!budget) throw new NotFoundException('Budget not found');
    await this.budgetsRepo.remove(budget);
    return { deleted: true };
  }
}