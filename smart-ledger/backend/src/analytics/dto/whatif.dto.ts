import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

export class HypotheticalDto {
  @IsString()
  label: string;

  @IsNumber()
  amount: number;

  @IsIn(['income', 'expense'])
  type: 'income' | 'expense';

  @IsIn(['once', 'weekly', 'monthly'])
  frequency: 'once' | 'weekly' | 'monthly';

  // Day offset from today (0 = today) this hypothetical starts on.
  @IsInt()
  @Min(0)
  startOffsetDays: number;
}

export class WhatIfDto {
  @IsInt()
  @Min(1)
  @Max(365)
  horizonDays: number;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HypotheticalDto)
  hypotheticals?: HypotheticalDto[];
}
