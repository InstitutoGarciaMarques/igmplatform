import { Module } from '@nestjs/common';
import { EnrollmentsService } from './enrollments.service';
import { EnrollmentsController } from './enrollments.controller';
import { PrismaService } from '../prisma.service';
import { EventsService } from '../common/events.service';

@Module({
  controllers: [EnrollmentsController],
  providers: [EnrollmentsService, PrismaService, EventsService],
})
export class EnrollmentsModule {}
