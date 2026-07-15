import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  Index,
  CreateDateColumn,
} from 'typeorm';
import { User } from '../users/user.entity';

// One row per user+category. Powers the Budgets tab: a monthly spending
// limit per category, compared live against that category's spend so far
// this calendar month.
@Entity('budgets')
@Index(['userId', 'category'], { unique: true })
export class Budget {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user: User;

  @Column()
  @Index()
  userId: string;

  @Column()
  category: string;

  @Column({ type: 'float' })
  monthlyLimit: number;

  @CreateDateColumn()
  createdAt: Date;
}
