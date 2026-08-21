import { defineStore } from 'pinia'
import { ref } from 'vue'
import type {
  CreateCustomerCommand,
  DeleteCustomerCommand,
  UpdateCustomerCommand,
} from '@/core/customers/entities/command/customer.commands'
import type { Customer } from '@/core/customers/entities/view/customer.view'
import { CustomersService } from '@/core/customers/services/customers.service'
import { createPaginatedList } from '@/stores/shared/paginated-list'
import { normalizeError } from '@/utils/error-normalizer.util'

export const useCustomersStore = defineStore('customers', () => {
  const customersService = CustomersService.getInstance()

  const selectedCustomer = ref<Customer | null>(null)

  const list = createPaginatedList<Customer>((params) =>
    customersService.getCustomers({
      page: params.page,
      perPage: params.perPage,
      search: params.search || undefined,
    }),
  )

  function selectCustomer(customer: Customer | null): void {
    selectedCustomer.value = customer
  }

  /** Las mutaciones propagan el `ApiError` para pintar errores de campo. */
  async function createCustomer(
    command: CreateCustomerCommand,
  ): Promise<Customer> {
    try {
      const created = await customersService.createCustomer(command)
      await list.reload()
      return created
    } catch (caught) {
      throw normalizeError(caught)
    }
  }

  async function updateCustomer(command: UpdateCustomerCommand): Promise<void> {
    try {
      await customersService.updateCustomer(command)
    } catch (caught) {
      throw normalizeError(caught)
    }

    await list.reload()
  }

  async function deleteCustomer(command: DeleteCustomerCommand): Promise<void> {
    try {
      await customersService.deleteCustomer(command)
    } catch (caught) {
      throw normalizeError(caught)
    }

    if (selectedCustomer.value?.id === command.id) {
      selectCustomer(null)
    }

    await list.reload()
  }

  return {
    customers: list.items,
    selectedCustomer,
    status: list.status,
    errorMessage: list.errorMessage,
    searchTerm: list.searchTerm,
    currentPage: list.currentPage,
    pageSize: list.pageSize,
    totalItems: list.totalItems,
    totalPages: list.totalPages,
    fetchCustomers: list.reload,
    setPage: list.setPage,
    setSearchTerm: list.setSearchTerm,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    selectCustomer,
  }
})
