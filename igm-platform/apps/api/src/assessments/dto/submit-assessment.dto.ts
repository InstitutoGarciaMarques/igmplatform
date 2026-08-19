import { IsArray, IsEmail, IsOptional, IsString, ValidateNested, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

class ResponseItemDto {
  @IsString()
  questionId: string;

  @IsInt()
  @Min(0)
  @Max(4)
  scoreValue: number;
}

export class SubmitAssessmentDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ResponseItemDto)
  responses: ResponseItemDto[];

  @IsOptional()
  @IsEmail({}, { message: 'Informe um e-mail válido.' })
  email?: string;

  @IsOptional()
  @IsString()
  companyId?: string;
}
