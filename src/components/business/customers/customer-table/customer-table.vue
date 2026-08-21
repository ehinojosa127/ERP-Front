<script lang="ts" src="./customer-table.ts"></script>

<template>
  <VTable striped hoverable>
    <template #head>
      <tr class="text-xs font-medium uppercase tracking-wide text-muted">
        <th
          v-for="column in columns"
          :key="column.label"
          scope="col"
          class="px-4 py-2.5"
          :class="column.alignCenter ? 'text-center' : 'text-left'"
        >
          {{ column.label }}
        </th>
      </tr>
    </template>

    <tr v-for="customer in customers" :key="customer.id">
      <td class="px-4 py-2.5 font-medium text-foreground">
        {{ fullName(customer) }}
      </td>
      <td class="px-4 py-2.5 text-muted">{{ displayValue(customer.dni) }}</td>
      <td class="px-4 py-2.5 text-muted">
        {{ displayValue(customer.phoneNumber) }}
      </td>
      <td class="px-4 py-2.5 text-muted">{{ displayValue(customer.city) }}</td>
      <td class="px-4 py-2.5 text-muted">
        {{ displayValue(customer.agencyDestination) }}
      </td>
      <td class="px-4 py-2.5">
        <div class="flex items-center justify-center gap-1">
          <VTooltip text="Ver detalle">
            <VButton
              variant="ghost"
              size="sm"
              aria-label="Ver detalle"
              @click="$emit('view', customer)"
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
              @click="$emit('edit', customer)"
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
              @click="$emit('delete', customer)"
            >
              <VIcon name="trash" :size="18" />
            </VButton>
          </VTooltip>
        </div>
      </td>
    </tr>
  </VTable>
</template>
