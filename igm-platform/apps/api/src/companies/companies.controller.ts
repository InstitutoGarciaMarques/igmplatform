import { Body, Controller, Get, Post, Param } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { CompaniesService } from './companies.service';
import { Public, CurrentUser, Roles } from '../auth/decorators/auth.decorators';
import { RequestProposalDto } from './dto/companies.dto';

@Controller('companies')
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Public()
  @Post('request-proposal')
  requestProposal(@Body() dto: RequestProposalDto) {
    return this.companiesService.requestProposal(dto);
  }

  @Get('me/dashboard')
  @Roles(RoleName.GESTOR_CORPORATIVO, RoleName.ADMINISTRADOR, RoleName.SUPER_ADMINISTRADOR)
  getDashboard(@CurrentUser('id') userId: string, @CurrentUser('roles') roles: string[]) {
    return this.companiesService.getCompanyDashboard(userId, roles);
  }

  @Post(':companyId/courses/:courseId/bulk-enroll')
  @Roles(RoleName.GESTOR_CORPORATIVO, RoleName.ADMINISTRADOR, RoleName.SUPER_ADMINISTRADOR)
  bulkEnroll(
    @Param('companyId') companyId: string,
    @Param('courseId') courseId: string,
    @Body('emails') emails: string[],
  ) {
    return this.companiesService.bulkEnroll(companyId, courseId, emails);
  }
}
