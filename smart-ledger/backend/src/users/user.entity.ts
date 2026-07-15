import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { Transaction } from '../transactions/transaction.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column()
  name: string;

  // Guilt-free "monthly safe-to-spend buffer" the user can set (used by
  // the What-If Time Machine feature to keep a cushion aside).
  @Column({ type: 'float', default: 0 })
  monthlySafetyBuffer: number;

  // --- Email verification (OTP) ---
  @Column({ default: false })
  isVerified: boolean;

  @Column({ type: 'varchar', nullable: true })
  otpCodeHash: string | null;

  @Column({ type: 'datetime', nullable: true })
  otpExpiresAt: Date | null;

  // --- Forgot / reset password ---
  @Column({ type: 'varchar', nullable: true })
  resetCodeHash: string | null;

  @Column({ type: 'datetime', nullable: true })
  resetExpiresAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Transaction, (t) => t.user)
  transactions: Transaction[];
}