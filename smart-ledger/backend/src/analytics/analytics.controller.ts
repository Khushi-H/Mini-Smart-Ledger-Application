import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';
import { AnalyticsService } from './analytics.service';
import { WhatIfDto } from './dto/whatif.dto';

@UseGuards(JwtAuthGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly service: AnalyticsService) {}

  @Get('timeline')
  getTimeline(
    @CurrentUser() user: { userId: string },
    @Query('days') days?: string,
  ) {
    return this.service.getTimeline(user.userId, days ? parseInt(days, 10) : 90);
  }

  @Post('whatif')
  whatIf(@CurrentUser() user: { userId: string }, @Body() dto: WhatIfDto) {
    return this.service.whatIf(user.userId, dto);
  }
}
