import {
  toPermission,
  type Permission,
  type PermissionResponse,
} from '@/core/roles/entities/view/permission.view'
import type { GetPermissionsPort } from '@/core/roles/ports/roles.ports'
import { httpAdapter } from '@/core/shared/adapters/http.adapter'
import { SingletonBase } from '@/core/shared/base/singleton.base'
import { API_ENDPOINTS } from '@/core/shared/constants/api-endpoints.constant'
import type {
  ApiEnvelope,
  LaravelPaginator,
  PaginatedResult,
} from '@/core/shared/entities/api-response.entity'
import { toPaginatedResult } from '@/utils/pagination.util'

type GetPermissionsResponse =
  | PermissionResponse[]
  | LaravelPaginator<PermissionResponse>

export class GetPermissionsUseCase
  extends SingletonBase
  implements GetPermissionsPort
{
  async execute(): Promise<PaginatedResult<Permission>> {
    const response =
      await httpAdapter.get<ApiEnvelope<GetPermissionsResponse>>(
        API_ENDPOINTS.PERMISSIONS.BASE,
      )

    const result = toPaginatedResult(response.data)

    return { ...result, items: result.items.map(toPermission) }
  }
}
