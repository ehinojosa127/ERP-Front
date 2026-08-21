export interface CreateUserCommand {
  username: string
  email: string
  password: string
  passwordConfirmation: string
  roleId: number
}

/** En edición la contraseña es opcional: si no viene, no se cambia. */
export interface UpdateUserCommand {
  id: number
  username: string
  email: string
  roleId: number
  password?: string
  passwordConfirmation?: string
}

export interface DeleteUserCommand {
  id: number
}
