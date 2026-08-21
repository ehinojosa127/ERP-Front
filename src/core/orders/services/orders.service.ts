import { SingletonBase } from '@/core/shared/base/singleton.base'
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
import type {
  CreateOrderPaymentPort,
  CreateOrderPort,
  DeleteOrderPaymentPort,
  DeleteOrderPort,
  GetOrderPaymentsPort,
  GetOrderPort,
  GetOrdersPort,
  UpdateOrderPort,
  UpdateOrderStatusPort,
  UpdateShipmentStatusPort,
} from '@/core/orders/ports/orders.ports'
import { CreateOrderPaymentUseCase } from '@/core/orders/use-cases/create-order-payment.use-case'
import { CreateOrderUseCase } from '@/core/orders/use-cases/create-order.use-case'
import type { CreateOrderResult } from '@/core/orders/use-cases/create-order.use-case'
import { DeleteOrderPaymentUseCase } from '@/core/orders/use-cases/delete-order-payment.use-case'
import { DeleteOrderUseCase } from '@/core/orders/use-cases/delete-order.use-case'
import { GetOrderPaymentsUseCase } from '@/core/orders/use-cases/get-order-payments.use-case'
import { GetOrderUseCase } from '@/core/orders/use-cases/get-order.use-case'
import { GetOrdersUseCase } from '@/core/orders/use-cases/get-orders.use-case'
import { UpdateOrderStatusUseCase } from '@/core/orders/use-cases/update-order-status.use-case'
import { UpdateOrderUseCase } from '@/core/orders/use-cases/update-order.use-case'
import { UpdateShipmentStatusUseCase } from '@/core/orders/use-cases/update-shipment-status.use-case'

export class OrdersService extends SingletonBase {
  private readonly getOrdersUseCase: GetOrdersPort =
    GetOrdersUseCase.getInstance()

  private readonly getOrderUseCase: GetOrderPort = GetOrderUseCase.getInstance()

  private readonly createOrderUseCase: CreateOrderPort =
    CreateOrderUseCase.getInstance()

  private readonly updateOrderUseCase: UpdateOrderPort =
    UpdateOrderUseCase.getInstance()

  private readonly deleteOrderUseCase: DeleteOrderPort =
    DeleteOrderUseCase.getInstance()

  private readonly updateOrderStatusUseCase: UpdateOrderStatusPort =
    UpdateOrderStatusUseCase.getInstance()

  private readonly getOrderPaymentsUseCase: GetOrderPaymentsPort =
    GetOrderPaymentsUseCase.getInstance()

  private readonly createOrderPaymentUseCase: CreateOrderPaymentPort =
    CreateOrderPaymentUseCase.getInstance()

  private readonly deleteOrderPaymentUseCase: DeleteOrderPaymentPort =
    DeleteOrderPaymentUseCase.getInstance()

  private readonly updateShipmentStatusUseCase: UpdateShipmentStatusPort =
    UpdateShipmentStatusUseCase.getInstance()

  getOrders(query: GetOrdersQuery): Promise<PaginatedResult<Order>> {
    return this.getOrdersUseCase.execute(query)
  }

  getOrder(query: GetOrderQuery): Promise<Order> {
    return this.getOrderUseCase.execute(query)
  }

  createOrder(command: CreateOrderCommand): Promise<CreateOrderResult> {
    return this.createOrderUseCase.execute(command)
  }

  updateOrder(command: UpdateOrderCommand): Promise<Order> {
    return this.updateOrderUseCase.execute(command)
  }

  deleteOrder(command: DeleteOrderCommand): Promise<void> {
    return this.deleteOrderUseCase.execute(command)
  }

  updateOrderStatus(command: UpdateOrderStatusCommand): Promise<Order> {
    return this.updateOrderStatusUseCase.execute(command)
  }

  getOrderPayments(
    command: GetOrderPaymentsCommand,
  ): Promise<PaginatedResult<OrderPayment>> {
    return this.getOrderPaymentsUseCase.execute(command)
  }

  createOrderPayment(
    command: CreateOrderPaymentCommand,
  ): Promise<OrderPayment> {
    return this.createOrderPaymentUseCase.execute(command)
  }

  deleteOrderPayment(command: DeleteOrderPaymentCommand): Promise<void> {
    return this.deleteOrderPaymentUseCase.execute(command)
  }

  updateShipmentStatus(command: UpdateShipmentStatusCommand): Promise<Order> {
    return this.updateShipmentStatusUseCase.execute(command)
  }
}
