<script lang="ts" src="./purchase-table.ts"></script>

<template>
  <VTable striped hoverable>
    <template #head>
      <tr class="text-xs font-medium uppercase tracking-wide text-muted">
        <th scope="col" class="px-4 py-2.5 text-left">Número</th>
        <th scope="col" class="px-4 py-2.5 text-left">
          <VColumnFilter
            title="Proveedor"
            :active="supplierActive"
            label="Filtrar por proveedor"
            @clear="emit('clearSupplier')"
          >
            <VSelect
              searchable
              id="purchases-supplier-filter"
              :model-value="supplier"
              name="supplier_filter"
              :options="supplierOptions"
              @update:model-value="emit('update:supplier', $event)"
            />
          </VColumnFilter>
        </th>
        <th scope="col" class="px-4 py-2.5 text-left">
          <VColumnFilter
            title="Fecha"
            :active="dateActive"
            label="Filtrar por fecha"
            @clear="emit('clearDate')"
          >
            <VInput
              id="purchases-date-from"
              :model-value="dateFrom"
              type="date"
              name="date_from"
              label="Desde"
              @update:model-value="emit('update:dateFrom', $event)"
            />
            <VInput
              id="purchases-date-to"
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
        <th scope="col" class="px-4 py-2.5 text-left">
          <VColumnFilter
            title="Estado"
            :active="statusActive"
            label="Filtrar por estado"
            @clear="emit('clearStatus')"
          >
            <VSelect
              id="purchases-status-filter"
              :model-value="status"
              name="status_filter"
              :options="statusOptions"
              @update:model-value="emit('update:status', $event)"
            />
          </VColumnFilter>
        </th>
        <th scope="col" class="px-4 py-2.5 text-left">
          <VColumnFilter
            title="Pago"
            :active="paymentStatusActive"
            label="Filtrar por estado de pago"
            @clear="emit('clearPaymentStatus')"
          >
            <VSelect
              id="purchases-payment-status-filter"
              :model-value="paymentStatus"
              name="payment_status_filter"
              :options="paymentStatusOptions"
              @update:model-value="emit('update:paymentStatus', $event)"
            />
          </VColumnFilter>
        </th>
        <th scope="col" class="px-4 py-2.5 text-left">
          <VColumnFilter
            title="Total"
            :active="totalActive"
            label="Filtrar por total"
            @clear="emit('clearTotal')"
          >
            <VInput
              id="purchases-min-total"
              :model-value="minTotal"
              type="number"
              name="min_total"
              label="Mínimo"
              placeholder="0"
              min="0"
              step="0.01"
              @update:model-value="emit('update:minTotal', $event)"
            />
            <VInput
              id="purchases-max-total"
              :model-value="maxTotal"
              type="number"
              name="max_total"
              label="Máximo"
              placeholder="Sin límite"
              min="0"
              step="0.01"
              @update:model-value="emit('update:maxTotal', $event)"
            />
            <VButton size="sm" class="w-full" @click="emit('applyTotal')">
              Aplicar
            </VButton>
          </VColumnFilter>
        </th>
        <th scope="col" class="px-4 py-2.5 text-center">Acciones</th>
      </tr>
    </template>

    <tr v-for="item in purchases" :key="item.id">
      <td class="px-4 py-2.5 font-medium tabular-nums text-foreground">
        {{ item.purchaseNumber }}
      </td>
      <td class="px-4 py-2.5 text-foreground">{{ supplierLabel(item) }}</td>
      <td class="px-4 py-2.5 text-muted">{{ formatDate(item.purchaseDate) }}</td>
      <td class="px-4 py-2.5">
        <VBadge :variant="PURCHASE_STATUS_BADGE[item.status]">
          {{ PURCHASE_STATUS_LABELS[item.status] }}
        </VBadge>
      </td>
      <td class="px-4 py-2.5">
        <VBadge :variant="PAYMENT_STATUS_BADGE[item.paymentStatus]">
          {{ PAYMENT_STATUS_LABELS[item.paymentStatus] }}
        </VBadge>
      </td>
      <td class="px-4 py-2.5 tabular-nums text-foreground">
        {{ formatCurrency(item.totalAmount) }}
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
          <VTooltip text="Gestionar compra">
            <VButton
              v-permission="managePermission"
              variant="ghost"
              size="sm"
              aria-label="Gestionar compra"
              @click="emit('manage', item)"
            >
              <VIcon name="settings" :size="18" />
            </VButton>
          </VTooltip>
        </div>
      </td>
    </tr>
  </VTable>
</template>
