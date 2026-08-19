import { SetMetadata, createParamDecorator, ExecutionContext } from '@nestjs/common';
import { RoleName } from '@prisma/client';

export const ROLES_KEY = 'roles';
/** Marca uma rota como restrita a um conjunto de papéis (RBAC). */
export const Roles = (...roles: RoleName[]) => SetMetadata(ROLES_KEY, roles);

export const IS_PUBLIC_KEY = 'isPublic';
/** Marca uma rota como pública, ignorando o JwtAuthGuard global. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

/** Injeta o usuário autenticado (via JWT) diretamente no handler. */
export const CurrentUser = createParamDecorator((data: string | undefined, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest();
  const user = request.user;
  return data ? user?.[data] : user;
});
