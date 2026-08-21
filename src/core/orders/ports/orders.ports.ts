import type { PaginatedResult } from '@/core/shared/entities/api-response.entity'
import type {
  CreateOrderCommand,
  CreateOrderPaymentCommand,
  DeleteOrderCommand,
  DeleteOrderPaymentCommand,
  GetOrderPaymentsCommand,
  UpdateOrderCommand,
  UpdateOrderStatusCommand,
  UpdateShipmentStatusCommand,
} from '@/core/orders/entities/command/order.commands'
import type {
  GetOrderQuery,
  GetOrdersQuery,
} from '@/core/orders/entities/query/order.queries'
import type {
  Order,
  OrderPayment,
} from '@/core/orders/entities/view/order.view'
import type { CreateOrderResult } from '@/core/orders/use-cases/create-order.use-case'

export interface GetOrdersPort {
  execute(query: GetOrdersQuery): Promise<PaginatedResult<Order>>
}

export interface GetOrderPort {
  execute(query: GetOrderQuery): Promise<Order>
}

export interface CreateOrderPort {
  execute(command: CreateOrderCommand): Promise<CreateOrderResult>
}

export interface UpdateOrderPort {
  execute(command: UpdateOrderCommand): Promise<Order>
}

export interface DeleteOrderPort {
  execute(command: DeleteOrderCommand): Promise<void>
}

export interface UpdateOrderStatusPort {
  execute(command: UpdateOrderStatusCommand): Promise<Order>
}

export interface GetOrderPaymentsPort {
  execute(
    command: GetOrderPaymentsCommand,
  ): Promise<PaginatedResult<OrderPayment>>
}

export interface CreateOrderPaymentPort {
  execute(command: CreateOrderPaymentCommand): Promise<OrderPayment>
}

export interface DeleteOrderPaymentPort {
  execute(command: DeleteOrderPaymentCommand): Promise<void>
}

export interface UpdateShipmentStatusPort {
  execute(command: UpdateShipmentStatusCommand): Promise<Order>
}
