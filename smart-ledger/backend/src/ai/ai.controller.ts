import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';
import { AiService } from './ai.service';
import { AdvisorRequestDto, ScanReceiptDto } from './dto/ai.dto';

@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  // Feature 1: "Can I afford this right now?"
  @Post('advisor')
  advisor(@CurrentUser() user: { userId: string }, @Body() dto: AdvisorRequestDto) {
    return this.aiService.adviseOnExpense(user.userId, dto);
  }

  // Feature 2: Smart OCR receipt scanner. Auth-guarded (not per-user data),
  // kept here rather than in TransactionsModule since it's purely an AI
  // extraction step - the resulting fields still go through the normal
  // create-transaction endpoint/validation once the user hits Save.
  @Post('scan-receipt')
  scanReceipt(@Body() dto: ScanReceiptDto) {
    return this.aiService.scanReceipt(dto);
  }
}