import { Module } from '@nestjs/common';
import { CompaniesService } from './companies.service';
import { CompaniesController } from './companies.controller';
import { PrismaService } from '../prisma.service';
import { EventsService } from '../common/events.service';

@Module({
  controllers: [CompaniesController],
  providers: [CompaniesService, PrismaService, EventsService],
})
export class CompaniesModule {}
