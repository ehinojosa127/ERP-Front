import type {
  LoginCommand,
  LogoutCommand,
  RegisterUserCommand,
} from '@/core/auth/entities/command/auth.commands'
import type {
  AuthSession,
  AuthUser,
} from '@/core/auth/entities/view/auth-user.view'
import type {
  GetCurrentUserPort,
  LoginPort,
  LogoutPort,
  RegisterUserPort,
} from '@/core/auth/ports/auth.ports'
import { GetCurrentUserUseCase } from '@/core/auth/use-cases/get-current-user.use-case'
import { LoginUseCase } from '@/core/auth/use-cases/login.use-case'
import { LogoutUseCase } from '@/core/auth/use-cases/logout.use-case'
import { RegisterUserUseCase } from '@/core/auth/use-cases/register-user.use-case'
import { SingletonBase } from '@/core/shared/base/singleton.base'

export class AuthService extends SingletonBase {
  private readonly loginUseCase: LoginPort = LoginUseCase.getInstance()
  private readonly logoutUseCase: LogoutPort = LogoutUseCase.getInstance()
  private readonly getCurrentUserUseCase: GetCurrentUserPort =
    GetCurrentUserUseCase.getInstance()

  private readonly registerUserUseCase: RegisterUserPort =
    RegisterUserUseCase.getInstance()

  login(command: LoginCommand): Promise<AuthSession> {
    return this.loginUseCase.execute(command)
  }

  logout(command: LogoutCommand): Promise<void> {
    return this.logoutUseCase.execute(command)
  }

  getCurrentUser(): Promise<AuthUser> {
    return this.getCurrentUserUseCase.execute()
  }

  register(command: RegisterUserCommand): Promise<AuthSession> {
    return this.registerUserUseCase.execute(command)
  }
}
