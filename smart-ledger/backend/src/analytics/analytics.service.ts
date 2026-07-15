import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from '../transactions/transaction.entity';
import { WhatIfDto } from './dto/whatif.dto';

function toISODate(d: Date) {
  return d.toISOString().slice(0, 10);
}

function addDays(d: Date, days: number) {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + days);
  return copy;
}

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly repo: Repository<Transaction>,
  ) {}

  // ---------------------------------------------------------------------
  // "Time Machine" balance scrubber
  //
  // getTimeline() lets the UI drag a slider through *real* history and see
  // the exact balance on any past date. whatIf() extends the same slider
  // into an imagined future, replaying hypothetical recurring
  // income/expenses on top of the real balance so users can "test drive"
  // a raise, a new subscription, or moving to a pricier apartment.
  // ---------------------------------------------------------------------
  async getTimeline(userId: string, days = 90) {
    const txs = await this.repo.find({ where: { userId } });
    const start = addDays(new Date(), -days);

    const sorted = [...txs].sort((a, b) => (a.date < b.date ? -1 : 1));
    let runningBalance = 0;
    for (const tx of sorted) {
      if (tx.date < toISODate(start)) {
        runningBalance += tx.type === 'income' ? tx.amount : -tx.amount;
      }
    }

    const byDate = new Map<string, number>();
    for (const tx of sorted) {
      if (tx.date >= toISODate(start)) {
        const delta = tx.type === 'income' ? tx.amount : -tx.amount;
        byDate.set(tx.date, (byDate.get(tx.date) || 0) + delta);
      }
    }

    const timeline: { date: string; balance: number }[] = [];
    let balance = runningBalance;
    for (let i = days; i >= 0; i--) {
      const date = toISODate(addDays(new Date(), -i));
      balance += byDate.get(date) || 0;
      timeline.push({ date, balance: Math.round(balance * 100) / 100 });
    }
    return { timeline, currentBalance: Math.round(balance * 100) / 100 };
  }

  // Whether a hypothetical fires on a given day offset from today
  // (day 0 = today, matching the "startOffsetDays: 0 = today" contract
  // documented on the DTO).
  private hypotheticalTriggers(
    h: NonNullable<WhatIfDto['hypotheticals']>[number],
    day: number,
  ) {
    const elapsed = day - h.startOffsetDays;
    if (elapsed < 0) return false;
    if (h.frequency === 'once') return elapsed === 0;
    if (h.frequency === 'weekly') return elapsed % 7 === 0;
    if (h.frequency === 'monthly') return elapsed % 30 === 0;
    return false;
  }

  async whatIf(userId: string, dto: WhatIfDto) {
    const { currentBalance } = await this.getTimeline(userId, 1);
    const hypotheticals = dto.hypotheticals || [];

    const projection: { date: string; balance: number; events: string[] }[] = [];
    let balance = currentBalance;

    // Bug fix: the projection loop used to start at day = 1, so a "once"
    // hypothetical added with startOffsetDays = 0 (i.e. "starting today",
    // which is the default the UI sends) could never match `elapsed === 0`
    // and would silently never apply - the graph stayed flat and the
    // balance never moved off the current value. We now apply any day-0
    // ("today") events to the starting balance first, then walk the rest
    // of the horizon from day 1 onward as before.
    for (const h of hypotheticals) {
      if (this.hypotheticalTriggers(h, 0)) {
        balance += h.type === 'income' ? h.amount : -h.amount;
      }
    }

    for (let day = 1; day <= dto.horizonDays; day++) {
      const events: string[] = [];
      for (const h of hypotheticals) {
        if (this.hypotheticalTriggers(h, day)) {
          balance += h.type === 'income' ? h.amount : -h.amount;
          events.push(`${h.type === 'income' ? '+' : '-'}₹${h.amount} ${h.label}`);
        }
      }
      projection.push({
        date: toISODate(addDays(new Date(), day)),
        balance: Math.round(balance * 100) / 100,
        events,
      });
    }

    return { startingBalance: currentBalance, projection };
  }
}