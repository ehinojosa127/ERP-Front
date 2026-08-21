import type {
  LoginCommand,
  LogoutCommand,
  RegisterUserCommand,
} from '@/core/auth/entities/command/auth.commands'
import type {
  AuthSession,
  AuthUser,
} from '@/core/auth/entities/view/auth-user.view'

export interface LoginPort {
  execute(command: LoginCommand): Promise<AuthSession>
}

export interface LogoutPort {
  execute(command: LogoutCommand): Promise<void>
}

export interface GetCurrentUserPort {
  execute(): Promise<AuthUser>
}

export interface RegisterUserPort {
  execute(command: RegisterUserCommand): Promise<AuthSession>
}
