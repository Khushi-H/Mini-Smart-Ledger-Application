import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from './transaction.entity';
import { CreateTransactionDto, UpdateTransactionDto } from './dto/transaction.dto';

const CATEGORY_MOOD: Record<string, string> = {
  food: '🍜',
  groceries: '🛒',
  rent: '🏠',
  travel: '✈️',
  entertainment: '🎬',
  shopping: '🛍️',
  health: '💊',
  salary: '💼',
  freelance: '💻',
  investment: '📈',
  gift: '🎁',
  utilities: '💡',
  other: '🧾',
};

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly repo: Repository<Transaction>,
  ) {}

  private deriveMood(category: string, type: 'income' | 'expense') {
    const key = category.trim().toLowerCase();
    return CATEGORY_MOOD[key] || (type === 'income' ? '💰' : '💸');
  }

  async findAll(userId: string) {
    return this.repo.find({
      where: { userId },
      order: { date: 'DESC', createdAt: 'DESC' },
    });
  }

  async findOne(userId: string, id: string) {
    const tx = await this.repo.findOne({ where: { id, userId } });
    if (!tx) throw new NotFoundException('Transaction not found');
    return tx;
  }

  async create(userId: string, dto: CreateTransactionDto) {
    const tx = this.repo.create({
      ...dto,
      userId,
      mood: this.deriveMood(dto.category, dto.type),
    });
    return this.repo.save(tx);
  }

  async update(userId: string, id: string, dto: UpdateTransactionDto) {
    const tx = await this.findOne(userId, id);
    Object.assign(tx, dto);
    if (dto.category || dto.type) {
      tx.mood = this.deriveMood(tx.category, tx.type);
    }
    return this.repo.save(tx);
  }

  async remove(userId: string, id: string) {
    const tx = await this.findOne(userId, id);
    await this.repo.remove(tx);
    return { deleted: true };
  }
}
