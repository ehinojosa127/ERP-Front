import { SingletonBase } from '@/core/shared/base/singleton.base'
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
import type {
  CreatePurchasePaymentPort,
  CreatePurchasePort,
  GetPurchasePaymentsPort,
  GetPurchasePort,
  GetPurchasesPort,
  UpdatePurchaseStatusPort,
} from '@/core/purchases/ports/purchases.ports'
import { CreatePurchasePaymentUseCase } from '@/core/purchases/use-cases/create-purchase-payment.use-case'
import { CreatePurchaseUseCase } from '@/core/purchases/use-cases/create-purchase.use-case'
import { GetPurchasePaymentsUseCase } from '@/core/purchases/use-cases/get-purchase-payments.use-case'
import { GetPurchaseUseCase } from '@/core/purchases/use-cases/get-purchase.use-case'
import { GetPurchasesUseCase } from '@/core/purchases/use-cases/get-purchases.use-case'
import { UpdatePurchaseStatusUseCase } from '@/core/purchases/use-cases/update-purchase-status.use-case'

export class PurchasesService extends SingletonBase {
  private readonly getPurchasesUseCase: GetPurchasesPort =
    GetPurchasesUseCase.getInstance()

  private readonly getPurchaseUseCase: GetPurchasePort =
    GetPurchaseUseCase.getInstance()

  private readonly createPurchaseUseCase: CreatePurchasePort =
    CreatePurchaseUseCase.getInstance()

  private readonly updatePurchaseStatusUseCase: UpdatePurchaseStatusPort =
    UpdatePurchaseStatusUseCase.getInstance()

  private readonly getPurchasePaymentsUseCase: GetPurchasePaymentsPort =
    GetPurchasePaymentsUseCase.getInstance()

  private readonly createPurchasePaymentUseCase: CreatePurchasePaymentPort =
    CreatePurchasePaymentUseCase.getInstance()

  getPurchases(query: GetPurchasesQuery): Promise<PaginatedResult<Purchase>> {
    return this.getPurchasesUseCase.execute(query)
  }

  getPurchase(query: GetPurchaseQuery): Promise<Purchase> {
    return this.getPurchaseUseCase.execute(query)
  }

  createPurchase(command: CreatePurchaseCommand): Promise<Purchase> {
    return this.createPurchaseUseCase.execute(command)
  }

  updatePurchaseStatus(command: UpdatePurchaseStatusCommand): Promise<Purchase> {
    return this.updatePurchaseStatusUseCase.execute(command)
  }

  getPurchasePayments(
    command: GetPurchasePaymentsCommand,
  ): Promise<PaginatedResult<PurchasePayment>> {
    return this.getPurchasePaymentsUseCase.execute(command)
  }

  createPurchasePayment(
    command: CreatePurchasePaymentCommand,
  ): Promise<PurchasePayment> {
    return this.createPurchasePaymentUseCase.execute(command)
  }
}
