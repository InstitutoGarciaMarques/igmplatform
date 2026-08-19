import { Controller, Get, Query } from '@nestjs/common';
import { RoleName } from '@prisma/client';
import { UsersService } from './users.service';
import { Roles } from '../auth/decorators/auth.decorators';

@Controller('admin/users')
@Roles(RoleName.ADMINISTRADOR, RoleName.SUPER_ADMINISTRADOR)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll(@Query('search') search?: string, @Query('skip') skip = '0', @Query('take') take = '20') {
    return this.usersService.findAll({ search, skip: Number(skip), take: Number(take) });
  }

  @Get('stats')
  getStats() {
    return this.usersService.getPlatformStats();
  }
}
