import { BadRequestException, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { TransactionsService } from '../transactions/transactions.service';
import { BudgetsService } from '../budgets/budgets.service';
import { UsersService } from '../users/users.service';
import { isInMonth } from '../common/date-range.util';
import {
  AdvisorRequestDto,
  AdvisorResponseDto,
  AdvisorVerdict,
  ScanReceiptDto,
  ScanReceiptResponseDto,
} from './dto/ai.dto';

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3-flash-preview';
const GEMINI_URL = (model: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

const RECEIPT_CATEGORIES = ['food', 'groceries', 'salary', 'entertainment', 'others'];

type GeminiPart = { text: string } | { inlineData: { mimeType: string; data: string } };

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    private readonly transactionsService: TransactionsService,
    private readonly budgetsService: BudgetsService,
    private readonly usersService: UsersService,
  ) {}

  // --- Feature 1: AI "Guilt-Free" Expense Advisor -------------------------
  async adviseOnExpense(userId: string, dto: AdvisorRequestDto): Promise<AdvisorResponseDto> {
    const context = await this.buildFinancialContext(userId);

    const prompt = `You are a witty, friendly, and smart personal finance coach for an Indian user (currency: INR/₹).
Analyze the user's current monthly income, existing budgets, current balance, and their desired purchase.
Give a realistic verdict and a short, actionable explanation grounded in their ACTUAL numbers below - refer to the real numbers in your explanation.

User's current numbers:
- Current balance (all-time): ₹${context.balance}
- This month's income so far: ₹${context.monthlyIncome}
- This month's expenses so far: ₹${context.monthlyExpense}
- Monthly safe-to-spend buffer they like to keep aside: ₹${context.safetyBuffer}
- Active budgets this month: ${context.budgetsSummary || 'none set'}

They are considering buying: "${dto.itemName}" for ₹${dto.price}.

Respond with STRICT JSON only, no markdown, no code fences, in exactly this shape:
{"verdict": "Go for it!" | "Wait a bit" | "Strictly avoid", "message": "2-3 short, actionable sentences referencing their real numbers"}`;

    const raw = await this.callGemini([{ text: prompt }]);
    const parsed = this.parseJsonResponse<{ verdict?: string; message?: string }>(raw);

    const verdict = this.normalizeVerdict(parsed.verdict);
    const message = parsed.message?.trim() || "Here's what I can tell from your numbers.";
    return { verdict, message };
  }

  // --- Feature 2: Smart OCR Receipt Scanner --------------------------------
  async scanReceipt(dto: ScanReceiptDto): Promise<ScanReceiptResponseDto> {
    const mimeType = dto.mimeType || 'image/jpeg';
    const prompt = `Analyze this receipt image. Extract the total amount, the date of transaction, the merchant name, and categorize the expense into one of these exactly: [${RECEIPT_CATEGORIES.join(', ')}].
Return the output strictly in this JSON format, no markdown, no code fences:
{ "amount": number, "date": "YYYY-MM-DD", "note": "string (merchant name)", "category": "string (one of the categories above, lowercase)" }
If a field can't be read from the image, use null for that field. If the date is not on the receipt, use null (do not guess today's date).`;

    const raw = await this.callGemini([
      { text: prompt },
      { inlineData: { mimeType, data: dto.imageBase64 } },
    ]);
    const parsed = this.parseJsonResponse<{
      amount?: number | string | null;
      date?: string | null;
      note?: string | null;
      category?: string | null;
    }>(raw);

    const amount =
      typeof parsed.amount === 'number'
        ? parsed.amount
        : typeof parsed.amount === 'string' && parsed.amount.trim() !== ''
        ? Number(parsed.amount)
        : null;

    const category =
      parsed.category && RECEIPT_CATEGORIES.includes(parsed.category.toLowerCase())
        ? parsed.category.toLowerCase()
        : null;

    // Only accept a well-formed yyyy-mm-dd date; anything else (or missing) stays null
    // so the frontend keeps its own default (today) instead of silently mis-filling a date.
    const date = parsed.date && /^\d{4}-\d{2}-\d{2}$/.test(parsed.date) ? parsed.date : null;

    return {
      amount: amount !== null && !Number.isNaN(amount) ? Math.round(amount * 100) / 100 : null,
      date,
      note: parsed.note?.trim() || null,
      category,
    };
  }

  // --- Shared helpers -------------------------------------------------------

  private async buildFinancialContext(userId: string) {
    const [transactions, budgets, user] = await Promise.all([
      this.transactionsService.findAll(userId),
      this.budgetsService.findAll(userId),
      this.usersService.findById(userId),
    ]);

    const now = new Date();
    const balance = round2(
      transactions.reduce((s, t) => s + (t.type === 'income' ? t.amount : -t.amount), 0),
    );
    const monthTx = transactions.filter((t) => isInMonth(t.date, now));
    const monthlyIncome = round2(
      monthTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0),
    );
    const monthlyExpense = round2(
      monthTx.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
    );
    const budgetsSummary = budgets
      .map((b) => `${b.category} ₹${b.spent}/₹${b.monthlyLimit}`)
      .join(', ');

    return {
      balance,
      monthlyIncome,
      monthlyExpense,
      safetyBuffer: user?.monthlySafetyBuffer || 0,
      budgetsSummary,
    };
  }

  private normalizeVerdict(v: string | undefined): AdvisorVerdict {
    const allowed: AdvisorVerdict[] = ['Go for it!', 'Wait a bit', 'Strictly avoid'];
    return allowed.find((a) => a.toLowerCase() === (v || '').trim().toLowerCase()) || 'Wait a bit';
  }

  private parseJsonResponse<T>(raw: string): T {
    // Gemini sometimes wraps JSON in ```json ... ``` fences despite instructions - strip them.
    const cleaned = raw.trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    try {
      return JSON.parse(cleaned) as T;
    } catch {
      this.logger.warn(`Could not parse Gemini response as JSON: ${cleaned.slice(0, 200)}`);
      throw new BadRequestException('The AI response could not be understood. Please try again.');
    }
  }

  private async callGemini(parts: GeminiPart[]): Promise<string> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new ServiceUnavailableException(
        'AI features are not configured yet. Set GEMINI_API_KEY on the backend to enable them.',
      );
    }

    const res = await fetch(GEMINI_URL(GEMINI_MODEL), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: { temperature: 0.4 },
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      this.logger.error(`Gemini API error ${res.status}: ${errBody.slice(0, 300)}`);
      throw new ServiceUnavailableException('The AI service is temporarily unavailable. Please try again.');
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || '').join('');
    if (!text) {
      throw new BadRequestException('The AI did not return a usable response. Please try again.');
    }
    return text;
  }
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}