import { IsIn, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';

// Feature 1: AI "Guilt-Free" Expense Advisor
export class AdvisorRequestDto {
  @IsString()
  @MinLength(1)
  itemName = '';

  @IsNumber()
  @Min(0.01)
  price = 0;
}

export type AdvisorVerdict = 'Go for it!' | 'Wait a bit' | 'Strictly avoid';

// Plain response shapes (no class-validator decorators - these are never
// validated as incoming input, only used as return types), given default
// values so TS's "property has no initializer" check (strictPropertyInitialization)
// stays quiet regardless of which tsconfig/editor strictness is in effect.
export class AdvisorResponseDto {
  verdict: AdvisorVerdict = 'Wait a bit';
  message = '';
}

// Feature 2: Smart OCR Receipt Scanner
export class ScanReceiptDto {
  @IsString()
  @MinLength(10)
  imageBase64 = '';

  @IsOptional()
  @IsIn(['image/jpeg', 'image/png', 'image/webp'])
  mimeType?: string;
}

export class ScanReceiptResponseDto {
  amount: number | null = null;
  date: string | null = null;
  note: string | null = null;
  category: string | null = null;
}