import { Body, Controller, Get, Param, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { AssessmentsService } from './assessments.service';
import { Public, CurrentUser } from '../auth/decorators/auth.decorators';
import { SubmitAssessmentDto } from './dto/submit-assessment.dto';

@Controller('assessments')
export class AssessmentsController {
  constructor(private readonly assessmentsService: AssessmentsService) {}

  @Public()
  @Get('questionnaire')
  getQuestionnaire() {
    return this.assessmentsService.getQuestionnaire();
  }

  @Public()
  @Post()
  submit(@Body() dto: SubmitAssessmentDto, @Req() req: Request) {
    // req.user existe se houver JWT válido (rota pública aceita ambos os casos)
    const userId = (req as any).user?.id ?? null;
    return this.assessmentsService.submit(dto, userId);
  }

  @Public()
  @Get(':id/result')
  getResult(@Param('id') id: string, @Req() req: Request) {
    const userId = (req as any).user?.id ?? null;
    return this.assessmentsService.getResult(id, userId);
  }

  @Get('me/history')
  getHistory(@CurrentUser('id') userId: string) {
    return this.assessmentsService.getHistory(userId);
  }
}
