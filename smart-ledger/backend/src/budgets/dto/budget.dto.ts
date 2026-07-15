import { IsNumber, IsString, Min, MinLength } from 'class-validator';

export class UpsertBudgetDto {
  @IsString()
  @MinLength(1)
  category: string;

  @IsNumber()
  @Min(0.01)
  monthlyLimit: number;
}
