<script lang="ts" src="./product-table.ts"></script>

<template>
  <VTable striped hoverable>
    <template #head>
      <tr class="text-xs font-medium uppercase tracking-wide text-muted">
        <th scope="col" class="px-4 py-2.5 text-left">Producto</th>
        <th scope="col" class="px-4 py-2.5 text-left">SKU</th>
        <th scope="col" class="px-4 py-2.5 text-left">
          <VColumnFilter
            title="Categoría"
            :active="categoryActive"
            label="Filtrar por categoría"
            @clear="emit('clearCategory')"
          >
            <VSelect
              searchable
              id="products-category-filter"
              :model-value="category"
              name="category_filter"
              :options="categoryOptions"
              @update:model-value="emit('update:category', $event)"
            />
          </VColumnFilter>
        </th>
        <th scope="col" class="px-4 py-2.5 text-left">Stock</th>
        <th scope="col" class="px-4 py-2.5 text-left">
          <VColumnFilter
            title="Precio venta"
            :active="priceActive"
            label="Filtrar por precio"
            @clear="emit('clearPrice')"
          >
            <VInput
              id="products-min-price"
              :model-value="minPrice"
              type="number"
              name="min_price"
              label="Mínimo"
              placeholder="0"
              min="0"
              step="0.01"
              @update:model-value="emit('update:minPrice', $event)"
            />
            <VInput
              id="products-max-price"
              :model-value="maxPrice"
              type="number"
              name="max_price"
              label="Máximo"
              placeholder="Sin límite"
              min="0"
              step="0.01"
              @update:model-value="emit('update:maxPrice', $event)"
            />
            <VButton size="sm" class="w-full" @click="emit('applyPrice')">
              Aplicar
            </VButton>
          </VColumnFilter>
        </th>
        <th scope="col" class="px-4 py-2.5 text-center">Acciones</th>
      </tr>
    </template>

    <tr v-for="item in products" :key="item.id">
      <td class="px-4 py-2.5 font-medium text-foreground">{{ item.name }}</td>
      <td class="px-4 py-2.5 tabular-nums text-muted">{{ item.sku }}</td>
      <td class="px-4 py-2.5 text-muted">{{ item.category?.name ?? '—' }}</td>
      <td class="px-4 py-2.5 tabular-nums text-foreground">{{ item.stock }}</td>
      <td class="px-4 py-2.5 tabular-nums text-foreground">
        {{ formatCurrency(item.salePrice) }}
      </td>
      <td class="px-4 py-2.5">
        <div class="flex items-center justify-center gap-1">
          <VTooltip text="Ver detalle">
            <VButton
              variant="ghost"
              size="sm"
              aria-label="Ver detalle"
              @click="emit('view', item)"
            >
              <VIcon name="view" :size="18" />
            </VButton>
          </VTooltip>
          <VTooltip text="Ver kardex">
            <VButton
              v-permission="kardexPermission"
              variant="ghost"
              size="sm"
              aria-label="Ver kardex"
              @click="emit('kardex', item)"
            >
              <VIcon name="inventory" :size="18" />
            </VButton>
          </VTooltip>
          <VTooltip text="Editar">
            <VButton
              v-permission="updatePermission"
              variant="ghost"
              size="sm"
              aria-label="Editar"
              @click="emit('edit', item)"
            >
              <VIcon name="edit" :size="18" />
            </VButton>
          </VTooltip>
          <VTooltip text="Eliminar">
            <VButton
              v-permission="deletePermission"
              variant="ghost"
              size="sm"
              class="text-[var(--color-danger)]"
              aria-label="Eliminar"
              @click="emit('delete', item)"
            >
              <VIcon name="trash" :size="18" />
            </VButton>
          </VTooltip>
        </div>
      </td>
    </tr>
  </VTable>
</template>
