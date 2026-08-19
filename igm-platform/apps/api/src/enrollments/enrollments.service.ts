import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma.service';
import { EventsService } from '../common/events.service';
import { EnrollDto, CompleteLessonDto } from './dto/enrollments.dto';
import { EnrollmentStatus, PaymentStatus } from '@prisma/client';

const CERTIFICATE_MIN_COMPLETION_PERCENTAGE = 100;

@Injectable()
export class EnrollmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventsService,
  ) {}

  async enroll(userId: string, courseId: string, dto: EnrollDto) {
    const course = await this.prisma.course.findUnique({ where: { id: courseId } });
    if (!course) throw new NotFoundException('Curso não encontrado.');

    const existing = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });
    if (existing && existing.status !== EnrollmentStatus.CANCELLED) {
      throw new ConflictException('Você já está matriculado neste curso.');
    }

    // Cursos gratuitos (ex: trilhas de onboarding) pulam a etapa de pagamento.
    if (course.priceCents === 0) {
      const enrollment = await this.activateEnrollment(userId, courseId);
      return { enrollmentId: enrollment.id, status: enrollment.status };
    }

    if (!dto.paymentMethodId) {
      throw new BadRequestException('Método de pagamento obrigatório para cursos pagos.');
    }

    // TODO produção: integrar com Stripe PaymentIntent real; abaixo, simulação síncrona.
    const payment = await this.prisma.payment.create({
      data: {
        userId,
        amountCents: course.priceCents,
        status: PaymentStatus.APPROVED,
        stripePaymentId: `pi_sim_${crypto.randomUUID()}`,
      },
    });

    const enrollment = await this.activateEnrollment(userId, courseId, payment.id);

    await this.events.publish({
      eventName: 'purchase_completed',
      entityId: payment.id,
      entityType: 'payment',
      userId,
      metadata: { courseId, amountCents: course.priceCents },
    });

    return { enrollmentId: enrollment.id, status: enrollment.status };
  }

  async completeLesson(userId: string, lessonId: string, dto: CompleteLessonDto) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { module: { include: { course: { include: { modules: { include: { lessons: true } } } } } } },
    });
    if (!lesson) throw new NotFoundException('Aula não encontrada.');

    const enrollment = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId: lesson.module.courseId } },
    });
    if (!enrollment) throw new NotFoundException('Matrícula não encontrada para este curso.');

    const completed = dto.watchedPercentage >= 80;

    await this.prisma.lessonProgress.upsert({
      where: { enrollmentId_lessonId: { enrollmentId: enrollment.id, lessonId } },
      update: {
        watchedPercentage: dto.watchedPercentage,
        completedAt: completed ? new Date() : null,
      },
      create: {
        enrollmentId: enrollment.id,
        lessonId,
        watchedPercentage: dto.watchedPercentage,
        completedAt: completed ? new Date() : null,
      },
    });

    if (completed) {
      await this.events.publish({
        eventName: 'lesson_completed',
        entityId: lessonId,
        entityType: 'lesson',
        userId,
      });
    }

    const progress = await this.recalculateProgress(enrollment.id, lesson.module.course);
    const nextLesson = this.findNextLesson(lesson.module.course, lessonId);

    if (progress >= CERTIFICATE_MIN_COMPLETION_PERCENTAGE) {
      await this.maybeIssueCertificate(enrollment.id, userId);
    }

    return { completed: true, nextLessonId: nextLesson?.id ?? null, progressPercentage: progress };
  }

  // ------------------------------------------------------------------

  private async activateEnrollment(userId: string, courseId: string, paymentId?: string) {
    const enrollment = await this.prisma.enrollment.upsert({
      where: { userId_courseId: { userId, courseId } },
      update: { status: EnrollmentStatus.ACTIVE },
      create: { userId, courseId, status: EnrollmentStatus.ACTIVE },
    });

    if (paymentId) {
      await this.prisma.payment.update({ where: { id: paymentId }, data: { enrollmentId: enrollment.id } });
    }

    await this.events.publish({
      eventName: 'enrollment_created',
      entityId: enrollment.id,
      entityType: 'enrollment',
      userId,
      metadata: { courseId },
    });

    return enrollment;
  }

  private async recalculateProgress(enrollmentId: string, course: any) {
    const totalLessons = course.modules.reduce((acc: number, m: any) => acc + m.lessons.length, 0);
    if (totalLessons === 0) return 0;

    const completedCount = await this.prisma.lessonProgress.count({
      where: { enrollmentId, completedAt: { not: null } },
    });

    const progressPercentage = Math.round((completedCount / totalLessons) * 100);

    await this.prisma.enrollment.update({
      where: { id: enrollmentId },
      data: {
        progressPercentage,
        ...(progressPercentage >= 100
          ? { status: EnrollmentStatus.COMPLETED, completedAt: new Date() }
          : {}),
      },
    });

    return progressPercentage;
  }

  private findNextLesson(course: any, currentLessonId: string) {
    const allLessons = course.modules.flatMap((m: any) => m.lessons);
    const idx = allLessons.findIndex((l: any) => l.id === currentLessonId);
    return idx >= 0 ? allLessons[idx + 1] : null;
  }

  /** Idempotente: nunca emite certificado duplicado para a mesma matrícula. */
  private async maybeIssueCertificate(enrollmentId: string, userId: string) {
    const existing = await this.prisma.certificate.findUnique({ where: { enrollmentId } });
    if (existing) return existing;

    const validationCode = crypto.randomBytes(16).toString('hex');

    const certificate = await this.prisma.certificate.create({
      data: { enrollmentId, userId, validationCode, status: 'issued' },
    });

    await this.events.publish({
      eventName: 'certificate_issued',
      entityId: certificate.id,
      entityType: 'certificate',
      userId,
      metadata: { enrollmentId, validationCode },
    });

    return certificate;
  }
}
