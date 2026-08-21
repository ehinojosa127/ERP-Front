import type { PaginatedResult } from '@/core/shared/entities/api-response.entity'
import type {
  CreatePurchaseCommand,
  CreatePurchasePaymentCommand,
  GetPurchasePaymentsCommand,
  UpdatePurchaseStatusCommand,
} from '@/core/purchases/entities/command/purchase.commands'
import type {
  GetPurchaseQuery,
  GetPurchasesQuery,
} from '@/core/purchases/entities/query/purchase.queries'
import type {
  Purchase,
  PurchasePayment,
} from '@/core/purchases/entities/view/purchase.view'

export interface GetPurchasesPort {
  execute(query: GetPurchasesQuery): Promise<PaginatedResult<Purchase>>
}

export interface GetPurchasePort {
  execute(query: GetPurchaseQuery): Promise<Purchase>
}

export interface CreatePurchasePort {
  execute(command: CreatePurchaseCommand): Promise<Purchase>
}

export interface UpdatePurchaseStatusPort {
  execute(command: UpdatePurchaseStatusCommand): Promise<Purchase>
}

export interface GetPurchasePaymentsPort {
  execute(
    command: GetPurchasePaymentsCommand,
  ): Promise<PaginatedResult<PurchasePayment>>
}

export interface CreatePurchasePaymentPort {
  execute(command: CreatePurchasePaymentCommand): Promise<PurchasePayment>
}
