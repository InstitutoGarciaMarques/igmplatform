import { IsString, IsOptional, IsEmail } from 'class-validator';

export class RequestProposalDto {
  @IsString()
  companyName: string;

  @IsString()
  segment: string;

  @IsOptional()
  @IsString()
  companySize?: string;

  @IsOptional()
  @IsString()
  mainChallenge?: string;

  @IsOptional()
  @IsString()
  message?: string;

  @IsString()
  contactName: string;

  @IsString()
  contactRole: string;

  @IsEmail({}, { message: 'Informe um e-mail corporativo válido.' })
  contactEmail: string;

  @IsOptional()
  @IsString()
  contactPhone?: string;
}
