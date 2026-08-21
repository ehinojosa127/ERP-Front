import type { ChangePasswordCommand } from '@/core/auth/entities/command/auth.commands'
import type {
  ChangePasswordPort,
  DeleteAvatarPort,
  UpdateAvatarPort,
} from '@/core/auth/ports/profile.ports'
import { ChangePasswordUseCase } from '@/core/auth/use-cases/change-password.use-case'
import { DeleteAvatarUseCase } from '@/core/auth/use-cases/delete-avatar.use-case'
import { UpdateAvatarUseCase } from '@/core/auth/use-cases/update-avatar.use-case'
import { SingletonBase } from '@/core/shared/base/singleton.base'

export class ProfileService extends SingletonBase {
  private readonly changePasswordUseCase: ChangePasswordPort =
    ChangePasswordUseCase.getInstance()

  private readonly updateAvatarUseCase: UpdateAvatarPort =
    UpdateAvatarUseCase.getInstance()

  private readonly deleteAvatarUseCase: DeleteAvatarPort =
    DeleteAvatarUseCase.getInstance()

  changePassword(command: ChangePasswordCommand): Promise<void> {
    return this.changePasswordUseCase.execute(command)
  }

  updateAvatar(file: Blob): Promise<string | null> {
    return this.updateAvatarUseCase.execute(file)
  }

  deleteAvatar(): Promise<void> {
    return this.deleteAvatarUseCase.execute()
  }
}
