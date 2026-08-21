<script lang="ts" src="./movement-table.ts"></script>

<template>
  <VTable striped hoverable>
    <template #head>
      <tr class="text-xs font-medium uppercase tracking-wide text-muted">
        <th scope="col" class="px-4 py-2.5 text-left">Producto</th>
        <th scope="col" class="px-4 py-2.5 text-left">
          <VColumnFilter
            title="Tipo"
            :active="typeActive"
            label="Filtrar por tipo"
            @clear="emit('clearType')"
          >
            <VSelect
              id="movements-type-filter"
              :model-value="type"
              name="type_filter"
              :options="typeOptions"
              @update:model-value="emit('update:type', $event)"
            />
          </VColumnFilter>
        </th>
        <th scope="col" class="px-4 py-2.5 text-left">Cantidad</th>
        <th scope="col" class="px-4 py-2.5 text-left">Costo unit.</th>
        <th scope="col" class="px-4 py-2.5 text-left">
          <VColumnFilter
            title="Fecha"
            :active="dateActive"
            label="Filtrar por fecha"
            @clear="emit('clearDate')"
          >
            <VInput
              id="movements-date-from"
              :model-value="dateFrom"
              type="date"
              name="date_from"
              label="Desde"
              @update:model-value="emit('update:dateFrom', $event)"
            />
            <VInput
              id="movements-date-to"
              :model-value="dateTo"
              type="date"
              name="date_to"
              label="Hasta"
              @update:model-value="emit('update:dateTo', $event)"
            />
            <VButton size="sm" class="w-full" @click="emit('applyDate')">
              Aplicar
            </VButton>
          </VColumnFilter>
        </th>
        <th scope="col" class="px-4 py-2.5 text-left">Referencia</th>
      </tr>
    </template>

    <tr v-for="item in movements" :key="item.id">
      <td class="px-4 py-2.5">
        <div class="font-medium text-foreground">
          {{ item.product?.name ?? '—' }}
        </div>
        <div class="text-xs text-muted">{{ item.product?.sku ?? '' }}</div>
      </td>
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
      <td class="px-4 py-2.5 text-muted">{{ formatDate(item.movementDate) }}</td>
      <td class="px-4 py-2.5 text-muted">{{ referenceLabel(item) }}</td>
    </tr>
  </VTable>
</template>
