import { IsOptional, IsString, IsNumber, Min, Max } from 'class-validator';

export class EnrollDto {
  @IsOptional()
  @IsString()
  paymentMethodId?: string;

  @IsOptional()
  @IsString()
  couponCode?: string;
}

export class CompleteLessonDto {
  @IsNumber()
  @Min(0)
  @Max(100)
  watchedPercentage: number;
}
