import type { ChangePasswordCommand } from '@/core/auth/entities/command/auth.commands'

export interface ChangePasswordPort {
  execute(command: ChangePasswordCommand): Promise<void>
}

export interface UpdateAvatarPort {
  execute(file: Blob): Promise<string | null>
}

export interface DeleteAvatarPort {
  execute(): Promise<void>
}
