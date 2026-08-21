<script lang="ts" src="./product-kardex-modal.ts"></script>

<template>
  <VModal
    :model-value="modelValue"
    :title="title"
    size="xl"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <div class="flex flex-col gap-4">
      <p v-if="subtitle" class="text-sm text-muted">{{ subtitle }}</p>

      <VDataState
        :status="listStatus"
        :error-message="errorMessage"
        empty-title="Sin movimientos"
        empty-description="Este producto aún no tiene movimientos de inventario."
        loading-label="Cargando kardex…"
        @retry="reload"
      >
        <div class="flex flex-col gap-4">
          <VTable striped>
            <template #head>
              <tr class="text-xs font-medium uppercase tracking-wide text-muted">
                <th class="px-4 py-2.5 text-left">Tipo</th>
                <th class="px-4 py-2.5 text-left">Cantidad</th>
                <th class="px-4 py-2.5 text-left">Costo unit.</th>
                <th class="px-4 py-2.5 text-left">Fecha</th>
                <th class="px-4 py-2.5 text-left">Referencia</th>
              </tr>
            </template>

            <tr
              v-for="item in movements"
              :key="item.id"
            >
              <td class="px-4 py-2.5">
                <VBadge :variant="typeBadge(item.type)">
                  {{ typeLabel(item.type) }}
                </VBadge>
              </td>
              <td class="px-4 py-2.5 tabular-nums text-foreground">
                {{ item.quantity }}
              </td>
              <td class="px-4 py-2.5 tabular-nums text-foreground">
                {{ formatCurrency(item.unitCost) }}
              </td>
              <td class="px-4 py-2.5 text-muted">
                {{ formatDate(item.movementDate) }}
              </td>
              <td class="px-4 py-2.5 text-muted">{{ referenceLabel(item) }}</td>
            </tr>
          </VTable>

          <VPagination
            :current-page="currentPage"
            :total-pages="totalPages"
            :total-items="totalItems"
            @update:current-page="setPage"
          />
        </div>
      </VDataState>
    </div>
  </VModal>
</template>
