import { defineStore } from 'pinia'
import { ref } from 'vue'
import type {
  CreateAttributeCommand,
  DeleteAttributeCommand,
  UpdateAttributeCommand,
} from '@/core/attributes/entities/command/attribute.commands'
import type { InventoryAttribute } from '@/core/attributes/entities/view/attribute.view'
import { AttributesService } from '@/core/attributes/services/attributes.service'
import { createPaginatedList } from '@/stores/shared/paginated-list'
import { normalizeError } from '@/utils/error-normalizer.util'

export const useAttributesStore = defineStore('attributes', () => {
  const attributesService = AttributesService.getInstance()
  const selectedAttribute = ref<InventoryAttribute | null>(null)

  const list = createPaginatedList<InventoryAttribute>((params) =>
    attributesService.getAttributes({
      page: params.page,
      perPage: params.perPage,
      search: params.search || undefined,
    }),
  )

  function selectAttribute(attribute: InventoryAttribute | null): void {
    selectedAttribute.value = attribute
  }

  async function createAttribute(
    command: CreateAttributeCommand,
  ): Promise<InventoryAttribute> {
    let created: InventoryAttribute

    try {
      created = await attributesService.createAttribute(command)
    } catch (caught) {
      throw normalizeError(caught)
    }

    await list.reload()

    return created
  }

  async function updateAttribute(command: UpdateAttributeCommand): Promise<void> {
    try {
      await attributesService.updateAttribute(command)
    } catch (caught) {
      throw normalizeError(caught)
    }

    await list.reload()
  }

  async function deleteAttribute(command: DeleteAttributeCommand): Promise<void> {
    try {
      await attributesService.deleteAttribute(command)
    } catch (caught) {
      throw normalizeError(caught)
    }

    if (selectedAttribute.value?.id === command.id) {
      selectAttribute(null)
    }

    await list.reload()
  }

  return {
    attributes: list.items,
    selectedAttribute,
    status: list.status,
    errorMessage: list.errorMessage,
    searchTerm: list.searchTerm,
    currentPage: list.currentPage,
    pageSize: list.pageSize,
    totalItems: list.totalItems,
    totalPages: list.totalPages,
    fetchAttributes: list.reload,
    setPage: list.setPage,
    setSearchTerm: list.setSearchTerm,
    createAttribute,
    updateAttribute,
    deleteAttribute,
    selectAttribute,
  }
})
