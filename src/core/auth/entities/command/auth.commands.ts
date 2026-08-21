export interface LoginCommand {
  email: string
  password: string
}

export interface LogoutCommand {
  refreshToken: string | null
}

export interface RegisterUserCommand {
  username: string
  email: string
  password: string
  passwordConfirmation: string
  roleId: number
}

export interface ChangePasswordCommand {
  currentPassword: string
  password: string
  passwordConfirmation: string
}
