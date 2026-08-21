import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type {
  CreateOrderCommand,
  CreateOrderPaymentCommand,
  DeleteOrderCommand,
  DeleteOrderPaymentCommand,
  UpdateOrderCommand,
  UpdateOrderStatusCommand,
  UpdateShipmentStatusCommand,
} from '@/core/orders/entities/command/order.commands'
import type { Order } from '@/core/orders/entities/view/order.view'
import { OrdersService } from '@/core/orders/services/orders.service'
import {
  PAYMENT_STATUS_FILTER_ALL,
  type PaymentStatusFilter,
} from '@/core/shared/enums/payment-status.enum'
import {
  ORDER_STATUS_FILTER_ALL,
  type OrderStatusFilter,
} from '@/core/shared/enums/order-status.enum'
import { createPaginatedList } from '@/stores/shared/paginated-list'
import { normalizeError } from '@/utils/error-normalizer.util'

export const useOrdersStore = defineStore('orders', () => {
  const ordersService = OrdersService.getInstance()
  const selectedOrder = ref<Order | null>(null)
  const statusFilter = ref<OrderStatusFilter>(ORDER_STATUS_FILTER_ALL)
  const paymentStatusFilter = ref<PaymentStatusFilter>(PAYMENT_STATUS_FILTER_ALL)
  const customerFilter = ref<number | null>(null)
  const dateFromFilter = ref<string | null>(null)
  const dateToFilter = ref<string | null>(null)
  const minTotalFilter = ref<number | null>(null)
  const maxTotalFilter = ref<number | null>(null)

  const list = createPaginatedList<Order>((params) =>
    ordersService.getOrders({
      page: params.page,
      perPage: params.perPage,
      search: params.search || undefined,
      status:
        statusFilter.value === ORDER_STATUS_FILTER_ALL
          ? undefined
          : statusFilter.value,
      paymentStatus:
        paymentStatusFilter.value === PAYMENT_STATUS_FILTER_ALL
          ? undefined
          : paymentStatusFilter.value,
      customerId: customerFilter.value ?? undefined,
      dateFrom: dateFromFilter.value ?? undefined,
      dateTo: dateToFilter.value ?? undefined,
      minTotal: minTotalFilter.value ?? undefined,
      maxTotal: maxTotalFilter.value ?? undefined,
    }),
  )

  const hasAdvancedFilters = computed(
    () =>
      statusFilter.value !== ORDER_STATUS_FILTER_ALL ||
      paymentStatusFilter.value !== PAYMENT_STATUS_FILTER_ALL ||
      customerFilter.value !== null ||
      dateFromFilter.value !== null ||
      dateToFilter.value !== null ||
      minTotalFilter.value !== null ||
      maxTotalFilter.value !== null,
  )

  function selectOrder(order: Order | null): void {
    selectedOrder.value = order
  }

  function setStatusFilter(filter: OrderStatusFilter): void {
    if (filter === statusFilter.value) return
    statusFilter.value = filter
    void list.reloadFromFirstPage()
  }

  function setPaymentStatusFilter(filter: PaymentStatusFilter): void {
    if (filter === paymentStatusFilter.value) return
    paymentStatusFilter.value = filter
    void list.reloadFromFirstPage()
  }

  function setCustomerFilter(customerId: number | null): void {
    if (customerFilter.value === customerId) return
    customerFilter.value = customerId
    void list.reloadFromFirstPage()
  }

  function setDateRangeFilter(from: string | null, to: string | null): void {
    if (dateFromFilter.value === from && dateToFilter.value === to) return
    dateFromFilter.value = from
    dateToFilter.value = to
    void list.reloadFromFirstPage()
  }

  function setTotalFilter(min: number | null, max: number | null): void {
    if (minTotalFilter.value === min && maxTotalFilter.value === max) return
    minTotalFilter.value = min
    maxTotalFilter.value = max
    void list.reloadFromFirstPage()
  }

  function clearAdvancedFilters(): void {
    const had = hasAdvancedFilters.value
    statusFilter.value = ORDER_STATUS_FILTER_ALL
    paymentStatusFilter.value = PAYMENT_STATUS_FILTER_ALL
    customerFilter.value = null
    dateFromFilter.value = null
    dateToFilter.value = null
    minTotalFilter.value = null
    maxTotalFilter.value = null
    if (had) void list.reloadFromFirstPage()
  }

  async function loadOrder(id: number): Promise<Order> {
    try {
      const order = await ordersService.getOrder({ id })
      selectedOrder.value = order
      return order
    } catch (caught) {
      throw normalizeError(caught)
    }
  }

  async function createOrder(command: CreateOrderCommand) {
    try {
      const created = await ordersService.createOrder(command)
      await list.reload()
      return created
    } catch (caught) {
      throw normalizeError(caught)
    }
  }

  async function updateOrder(command: UpdateOrderCommand): Promise<Order> {
    try {
      const updated = await ordersService.updateOrder(command)
      selectedOrder.value = updated
      await list.reload()
      return updated
    } catch (caught) {
      throw normalizeError(caught)
    }
  }

  async function deleteOrder(command: DeleteOrderCommand): Promise<void> {
    try {
      await ordersService.deleteOrder(command)
    } catch (caught) {
      throw normalizeError(caught)
    }
    if (selectedOrder.value?.id === command.id) selectOrder(null)
    await list.reload()
  }

  async function updateOrderStatus(
    command: UpdateOrderStatusCommand,
  ): Promise<Order> {
    try {
      const updated = await ordersService.updateOrderStatus(command)
      selectedOrder.value = updated
      await list.reload()
      return updated
    } catch (caught) {
      throw normalizeError(caught)
    }
  }

  async function createOrderPayment(
    command: CreateOrderPaymentCommand,
  ): Promise<void> {
    try {
      await ordersService.createOrderPayment(command)
      selectedOrder.value = await ordersService.getOrder({ id: command.orderId })
      await list.reload()
    } catch (caught) {
      throw normalizeError(caught)
    }
  }

  async function deleteOrderPayment(
    command: DeleteOrderPaymentCommand,
  ): Promise<void> {
    try {
      await ordersService.deleteOrderPayment(command)
      selectedOrder.value = await ordersService.getOrder({ id: command.orderId })
      await list.reload()
    } catch (caught) {
      throw normalizeError(caught)
    }
  }

  async function updateShipmentStatus(
    command: UpdateShipmentStatusCommand,
  ): Promise<Order> {
    try {
      const updated = await ordersService.updateShipmentStatus(command)
      selectedOrder.value = updated
      await list.reload()
      return updated
    } catch (caught) {
      throw normalizeError(caught)
    }
  }

  return {
    orders: list.items,
    selectedOrder,
    statusFilter,
    paymentStatusFilter,
    customerFilter,
    dateFromFilter,
    dateToFilter,
    minTotalFilter,
    maxTotalFilter,
    hasAdvancedFilters,
    status: list.status,
    errorMessage: list.errorMessage,
    searchTerm: list.searchTerm,
    currentPage: list.currentPage,
    pageSize: list.pageSize,
    totalItems: list.totalItems,
    totalPages: list.totalPages,
    fetchOrders: list.reload,
    setPage: list.setPage,
    setSearchTerm: list.setSearchTerm,
    setStatusFilter,
    setPaymentStatusFilter,
    setCustomerFilter,
    setDateRangeFilter,
    setTotalFilter,
    clearAdvancedFilters,
    selectOrder,
    loadOrder,
    createOrder,
    updateOrder,
    deleteOrder,
    updateOrderStatus,
    createOrderPayment,
    deleteOrderPayment,
    updateShipmentStatus,
  }
})
