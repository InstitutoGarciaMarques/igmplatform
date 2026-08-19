import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(params: { search?: string; skip?: number; take?: number }) {
    const { search, skip = 0, take = 20 } = params;
    const [items, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where: {
          deletedAt: null,
          ...(search
            ? {
                OR: [
                  { email: { contains: search, mode: 'insensitive' } },
                  { profile: { fullName: { contains: search, mode: 'insensitive' } } },
                ],
              }
            : {}),
        },
        include: { profile: true, roles: { include: { role: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      this.prisma.user.count({ where: { deletedAt: null } }),
    ]);
    return { items, total, skip, take };
  }

  async getPlatformStats() {
    const [activeUsers, enrollmentsThisMonth, totalRevenueCents] = await Promise.all([
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.enrollment.count({
        where: { enrolledAt: { gte: new Date(new Date().setDate(1)) } },
      }),
      this.prisma.payment.aggregate({
        _sum: { amountCents: true },
        where: { status: 'APPROVED' },
      }),
    ]);

    return {
      activeUsers,
      enrollmentsThisMonth,
      totalRevenueCents: totalRevenueCents._sum.amountCents ?? 0,
    };
  }
}
