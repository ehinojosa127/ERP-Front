import { defineStore } from 'pinia'
import { ref } from 'vue'
import type {
  CreateSupplierCommand,
  DeleteSupplierCommand,
  UpdateSupplierCommand,
} from '@/core/suppliers/entities/command/supplier.commands'
import {
  SUPPLIER_KIND_ALL,
  type Supplier,
  type SupplierKindFilter,
} from '@/core/suppliers/entities/view/supplier.view'
import { SuppliersService } from '@/core/suppliers/services/suppliers.service'
import { createPaginatedList } from '@/stores/shared/paginated-list'
import { normalizeError } from '@/utils/error-normalizer.util'

export const useSuppliersStore = defineStore('suppliers', () => {
  const suppliersService = SuppliersService.getInstance()

  const selectedSupplier = ref<Supplier | null>(null)
  const kindFilter = ref<SupplierKindFilter>(SUPPLIER_KIND_ALL)

  // El filtro de tipo viaja al backend igual que la búsqueda: nada se recorta
  // en el cliente, que solo tiene la página actual.
  const list = createPaginatedList<Supplier>((params) =>
    suppliersService.getSuppliers({
      page: params.page,
      perPage: params.perPage,
      search: params.search || undefined,
      kind: kindFilter.value === SUPPLIER_KIND_ALL ? undefined : kindFilter.value,
    }),
  )

  function selectSupplier(supplier: Supplier | null): void {
    selectedSupplier.value = supplier
  }

  function setKindFilter(filter: SupplierKindFilter): void {
    if (filter === kindFilter.value) {
      return
    }

    kindFilter.value = filter
    void list.reloadFromFirstPage()
  }

  async function createSupplier(
    command: CreateSupplierCommand,
  ): Promise<Supplier> {
    let created: Supplier

    try {
      created = await suppliersService.createSupplier(command)
    } catch (caught) {
      throw normalizeError(caught)
    }

    await list.reload()

    return created
  }

  async function updateSupplier(command: UpdateSupplierCommand): Promise<void> {
    try {
      await suppliersService.updateSupplier(command)
    } catch (caught) {
      throw normalizeError(caught)
    }

    await list.reload()
  }

  async function deleteSupplier(command: DeleteSupplierCommand): Promise<void> {
    try {
      await suppliersService.deleteSupplier(command)
    } catch (caught) {
      throw normalizeError(caught)
    }

    if (selectedSupplier.value?.id === command.id) {
      selectSupplier(null)
    }

    await list.reload()
  }

  return {
    suppliers: list.items,
    selectedSupplier,
    kindFilter,
    status: list.status,
    errorMessage: list.errorMessage,
    searchTerm: list.searchTerm,
    currentPage: list.currentPage,
    pageSize: list.pageSize,
    totalItems: list.totalItems,
    totalPages: list.totalPages,
    fetchSuppliers: list.reload,
    setPage: list.setPage,
    setSearchTerm: list.setSearchTerm,
    setKindFilter,
    createSupplier,
    updateSupplier,
    deleteSupplier,
    selectSupplier,
  }
})
