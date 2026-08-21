<script lang="ts" src="./supplier-table.ts"></script>

<template>
  <VTable striped hoverable>
    <template #head>
      <tr class="text-xs font-medium uppercase tracking-wide text-muted">
        <th scope="col" class="px-4 py-2.5 text-left">Proveedor</th>
        <th scope="col" class="px-4 py-2.5 text-left">
          <VColumnFilter
            title="Tipo"
            :active="kindActive"
            label="Filtrar por tipo"
            @clear="emit('clearKind')"
          >
            <VSelect
              id="suppliers-kind-filter"
              :model-value="kind"
              name="kind_filter"
              :options="kindOptions"
              @update:model-value="emit('update:kind', $event)"
            />
          </VColumnFilter>
        </th>
        <th scope="col" class="px-4 py-2.5 text-left">RUC</th>
        <th scope="col" class="px-4 py-2.5 text-left">DNI</th>
        <th scope="col" class="px-4 py-2.5 text-left">Teléfono</th>
        <th scope="col" class="px-4 py-2.5 text-left">Ciudad</th>
        <th scope="col" class="px-4 py-2.5 text-center">Acciones</th>
      </tr>
    </template>

    <tr v-for="row in rows" :key="row.supplier.id">
      <td class="px-4 py-2.5 font-medium text-foreground">
        {{ row.displayName }}
      </td>
      <td class="px-4 py-2.5">
        <VBadge :variant="row.isCompany ? 'info' : 'default'">
          {{ row.kindLabel }}
        </VBadge>
      </td>
      <td class="px-4 py-2.5 tabular-nums text-muted">{{ row.ruc }}</td>
      <td class="px-4 py-2.5 tabular-nums text-muted">{{ row.dni }}</td>
      <td class="px-4 py-2.5 tabular-nums text-muted">{{ row.phoneNumber }}</td>
      <td class="px-4 py-2.5 text-muted">{{ row.city }}</td>
      <td class="px-4 py-2.5">
        <div class="flex items-center justify-center gap-1">
          <VTooltip text="Ver detalle">
            <VButton
              variant="ghost"
              size="sm"
              aria-label="Ver detalle"
              @click="emit('view', row.supplier)"
            >
              <VIcon name="view" :size="18" />
            </VButton>
          </VTooltip>
          <VTooltip text="Editar">
            <VButton
              v-permission="updatePermission"
              variant="ghost"
              size="sm"
              icon-only
              aria-label="Editar"
              @click="emit('edit', row.supplier)"
            >
              <VIcon name="edit" :size="18" />
            </VButton>
          </VTooltip>
          <VTooltip text="Eliminar">
            <VButton
              v-permission="deletePermission"
              variant="ghost"
              size="sm"
              icon-only
              class="text-[var(--color-danger)]"
              aria-label="Eliminar"
              @click="emit('delete', row.supplier)"
            >
              <VIcon name="trash" :size="18" />
            </VButton>
          </VTooltip>
        </div>
      </td>
    </tr>
  </VTable>
</template>
