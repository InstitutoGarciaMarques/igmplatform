import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { RoleName } from '@prisma/client';

@Injectable()
export class CoursesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(params: { category?: string; search?: string }) {
    return this.prisma.course.findMany({
      where: {
        isPublished: true,
        ...(params.search
          ? { title: { contains: params.search, mode: 'insensitive' } }
          : {}),
      },
      include: { instructor: { include: { profile: true } }, modules: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findBySlug(slug: string) {
    const course = await this.prisma.course.findUnique({
      where: { slug },
      include: {
        instructor: { include: { profile: true } },
        modules: {
          orderBy: { orderIndex: 'asc' },
          include: { lessons: { orderBy: { orderIndex: 'asc' } } },
        },
      },
    });
    if (!course) throw new NotFoundException('Curso não encontrado.');
    return course;
  }

  /** Instrutores só podem editar os próprios cursos — isolamento por propriedade (RBAC + ownership). */
  async assertOwnership(courseId: string, userId: string, userRoles: string[]) {
    if (userRoles.includes(RoleName.ADMINISTRADOR) || userRoles.includes(RoleName.SUPER_ADMINISTRADOR)) {
      return true;
    }
    const course = await this.prisma.course.findUnique({ where: { id: courseId } });
    if (!course || course.instructorId !== userId) {
      throw new NotFoundException('Curso não encontrado ou sem permissão de edição.');
    }
    return true;
  }
}
