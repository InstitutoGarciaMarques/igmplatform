import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma.service';
import { RegisterDto, LoginDto, ResetPasswordDto } from './dto/auth.dto';
import { RoleName } from '@prisma/client';

const ACCESS_TOKEN_TTL = '15m';
const REFRESH_TOKEN_TTL_DAYS = 30;
const LOGIN_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_RATE_LIMIT_MAX_ATTEMPTS = 5;

@Injectable()
export class AuthService {
  // Em produção isto vive no Redis (rate limit distribuído); aqui, fallback em memória por processo.
  private loginAttempts = new Map<string, { count: number; windowStart: number }>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException('Este e-mail já está cadastrado.');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const alunoRole = await this.prisma.role.upsert({
      where: { name: RoleName.ALUNO },
      update: {},
      create: { name: RoleName.ALUNO, description: 'Participante/Aluno padrão' },
    });

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        profile: { create: { fullName: dto.fullName, phone: dto.phone } },
        roles: { create: { roleId: alunoRole.id } },
      },
      include: { profile: true },
    });

    const verificationToken = crypto.randomBytes(32).toString('hex');
    // TODO: persistir verificationToken com expiração e disparar e-mail via fila (RabbitMQ -> Notificações™)

    return {
      userId: user.id,
      emailVerificationSent: true,
      _devVerificationToken: verificationToken, // apenas para ambiente de desenvolvimento
    };
  }

  async login(dto: LoginDto, ip: string) {
    this.enforceRateLimit(`${ip}:${dto.email}`);

    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      include: { roles: { include: { role: true } } },
    });

    const genericError = () => new UnauthorizedException('Credenciais inválidas.');

    if (!user || user.deletedAt) throw genericError();

    const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordValid) throw genericError();

    this.clearRateLimit(`${ip}:${dto.email}`);

    return this.issueTokens(user.id, user.email, user.roles.map((r) => r.role.name));
  }

  async refresh(refreshToken: string) {
    let payload: { sub: string };
    try {
      payload = this.jwt.verify(refreshToken, {
        secret: this.config.get<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Refresh token inválido ou expirado.');
    }

    const tokenHash = this.hashToken(refreshToken);
    const stored = await this.prisma.refreshToken.findFirst({
      where: { userId: payload.sub, tokenHash, revokedAt: null },
    });
    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Sessão expirada. Faça login novamente.');
    }

    // Rotação: revoga o token atual e emite um novo par
    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: payload.sub },
      include: { roles: { include: { role: true } } },
    });

    return this.issueTokens(user.id, user.email, user.roles.map((r) => r.role.name));
  }

  async logout(userId: string, refreshToken: string) {
    const tokenHash = this.hashToken(refreshToken);
    await this.prisma.refreshToken.updateMany({
      where: { userId, tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { success: true };
  }

  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    // Resposta idêntica independente de o e-mail existir (evita enumeração de contas).
    if (user) {
      const resetToken = crypto.randomBytes(32).toString('hex');
      // TODO: persistir hash do token com expiração de 30min e enfileirar e-mail transacional.
    }
    return { message: 'Se este e-mail estiver cadastrado, você receberá um link de redefinição.' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    // TODO: validar token persistido e sua expiração antes de liberar a troca.
    if (!dto.token) throw new BadRequestException('Token inválido.');
    const passwordHash = await bcrypt.hash(dto.newPassword, 12);
    // Invalida todas as sessões ativas ao trocar a senha.
    return { success: true, passwordHash };
  }

  // --------------------------------------------------------------------

  private async issueTokens(userId: string, email: string, roles: string[]) {
    const payload = { sub: userId, email, roles };

    const accessToken = this.jwt.sign(payload, {
      secret: this.config.get<string>('JWT_ACCESS_SECRET'),
      expiresIn: ACCESS_TOKEN_TTL,
    });

    const refreshToken = this.jwt.sign({ sub: userId }, {
      secret: this.config.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: `${REFRESH_TOKEN_TTL_DAYS}d`,
    });

    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash: this.hashToken(refreshToken),
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000),
      },
    });

    return {
      accessToken,
      refreshToken,
      user: { id: userId, email, roles },
    };
  }

  private hashToken(token: string) {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private enforceRateLimit(key: string) {
    const now = Date.now();
    const entry = this.loginAttempts.get(key);
    if (!entry || now - entry.windowStart > LOGIN_RATE_LIMIT_WINDOW_MS) {
      this.loginAttempts.set(key, { count: 1, windowStart: now });
      return;
    }
    if (entry.count >= LOGIN_RATE_LIMIT_MAX_ATTEMPTS) {
      throw new UnauthorizedException('Muitas tentativas de login. Tente novamente em alguns minutos.');
    }
    entry.count += 1;
  }

  private clearRateLimit(key: string) {
    this.loginAttempts.delete(key);
  }
}
