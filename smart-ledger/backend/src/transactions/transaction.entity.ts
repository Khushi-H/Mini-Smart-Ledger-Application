import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  Index,
} from 'typeorm';
import { User } from '../users/user.entity';

export type TransactionType = 'income' | 'expense';

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (u) => u.transactions, { onDelete: 'CASCADE' })
  user: User;

  @Column()
  @Index()
  userId: string;

  @Column({ type: 'float' })
  amount: number;

  @Column({ type: 'text' })
  type: TransactionType;

  @Column()
  category: string;

  @Column({ nullable: true })
  note: string;

  // ISO date (yyyy-mm-dd) the transaction actually happened on -
  // separate from createdAt so back-dated entries work correctly.
  @Column()
  @Index()
  date: string;

  // Optional emoji "mood" tag - auto-derived if not supplied. Powers the
  // Spending Mood Calendar on the frontend.
  @Column({ default: '' })
  mood: string;

  @CreateDateColumn()
  createdAt: Date;
}
