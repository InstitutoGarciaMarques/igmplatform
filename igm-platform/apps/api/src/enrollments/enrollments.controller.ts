import { Body, Controller, Param, Post } from '@nestjs/common';
import { EnrollmentsService } from './enrollments.service';
import { CurrentUser } from '../auth/decorators/auth.decorators';
import { EnrollDto, CompleteLessonDto } from './dto/enrollments.dto';

@Controller()
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  @Post('courses/:courseId/enroll')
  enroll(
    @Param('courseId') courseId: string,
    @Body() dto: EnrollDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.enrollmentsService.enroll(userId, courseId, dto);
  }

  @Post('lessons/:lessonId/complete')
  completeLesson(
    @Param('lessonId') lessonId: string,
    @Body() dto: CompleteLessonDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.enrollmentsService.completeLesson(userId, lessonId, dto);
  }
}
