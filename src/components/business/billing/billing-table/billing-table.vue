<script lang="ts" src="./billing-table.ts"></script>

<template>
  <VTable striped hoverable content-sized>
    <template #head>
      <tr class="text-xs font-medium uppercase tracking-wide text-muted">
        <th class="px-4 py-2.5 text-left">Tipo</th>
        <th class="px-4 py-2.5 text-left">Número</th>
        <th class="px-4 py-2.5 text-left">Pedido</th>
        <th class="px-4 py-2.5 text-left">Receptor</th>
        <th class="px-4 py-2.5 text-left">Fecha</th>
        <th class="px-4 py-2.5 text-left">Total</th>
        <th class="px-4 py-2.5 text-left">Estado</th>
        <!-- OCULTO_FACTURACION_ELECTRONICA: columna y acciones SUNAT. -->
        <th v-if="SHOW_ELECTRONIC_BILLING" class="px-4 py-2.5 text-left">SUNAT</th>
        <th class="whitespace-nowrap px-4 py-2.5 text-center">Acciones</th>
      </tr>
    </template>

    <tr v-for="item in documents" :key="item.id">
      <td class="px-4 py-2.5 text-foreground">
        <div>{{ documentTypeLabel(item) }}</div>
      </td>
      <td class="px-4 py-2.5 font-medium tabular-nums text-foreground">
        {{ item.fullNumber ?? '—' }}
      </td>
      <td class="px-4 py-2.5 tabular-nums text-muted">
        {{ item.orderNumber ?? item.externalReference ?? '—' }}
      </td>
      <td class="px-4 py-2.5 text-foreground">
        <div>{{ item.recipientName ?? '—' }}</div>
        <p v-if="item.recipientDocument" class="text-xs text-muted">
          {{ item.recipientDocument }}
        </p>
      </td>
      <td class="px-4 py-2.5 text-muted">
        {{ item.issueDate ? formatDate(item.issueDate) : '—' }}
      </td>
      <td class="px-4 py-2.5 tabular-nums text-foreground">
        {{ item.total != null ? formatCurrency(item.total) : '—' }}
      </td>
      <td class="px-4 py-2.5">
        <VBadge :variant="billingDocumentStatusBadge(item.documentStatus)">
          {{ documentStatusLabel(item) }}
        </VBadge>
      </td>
      <td v-if="SHOW_ELECTRONIC_BILLING" class="px-4 py-2.5">
        <VBadge :variant="billingSunatStatusBadge(item.internal ? null : item.sunatStatus)">
          {{ sunatStatusLabel(item) }}
        </VBadge>
      </td>
      <td class="whitespace-nowrap px-4 py-2.5">
        <div class="flex shrink-0 flex-nowrap items-center justify-center gap-0.5">
          <VTooltip text="Ver comprobante">
            <VButton
              v-permission="detailPermission"
              variant="ghost"
              size="sm"
              aria-label="Ver comprobante"
              :disabled="!canViewDetail || isBusy(item.id)"
              @click="emitView(item)"
            >
              <VIcon name="view" :size="18" />
            </VButton>
          </VTooltip>

          <VTooltip v-if="SHOW_ELECTRONIC_BILLING && item.canRetry" text="Reintentar envío">
            <VButton
              v-permission="retryPermission"
              variant="ghost"
              size="sm"
              aria-label="Reintentar envío"
              :loading="isActionLoading(item.id, 'retry')"
              :disabled="isBusy(item.id) && !isActionLoading(item.id, 'retry')"
              @click="emitRetry(item)"
            >
              <VIcon name="refresh" :size="18" />
            </VButton>
          </VTooltip>

          <VTooltip v-if="SHOW_ELECTRONIC_BILLING && item.canConsult && !item.internal" text="Consultar SUNAT">
            <VButton
              v-permission="consultPermission"
              variant="ghost"
              size="sm"
              aria-label="Consultar SUNAT"
              :loading="isActionLoading(item.id, 'consult')"
              :disabled="isBusy(item.id) && !isActionLoading(item.id, 'consult')"
              @click="emitConsult(item)"
            >
              <VIcon name="search" :size="18" />
            </VButton>
          </VTooltip>

          <VTooltip text="Regenerar PDF">
            <VButton
              v-permission="regeneratePdfPermission"
              variant="ghost"
              size="sm"
              aria-label="Regenerar PDF"
              :loading="isActionLoading(item.id, 'regenerate')"
              :disabled="isBusy(item.id) && !isActionLoading(item.id, 'regenerate')"
              @click="emitRegenerate(item)"
            >
              <VIcon name="regenerate-pdf" :size="18" />
            </VButton>
          </VTooltip>

          <VTooltip v-if="SHOW_ELECTRONIC_BILLING && item.canCancel && !item.internal" text="Dar de baja">
            <VButton
              v-permission="cancelPermission"
              variant="ghost"
              size="sm"
              aria-label="Dar de baja"
              :loading="isActionLoading(item.id, 'cancel')"
              :disabled="isBusy(item.id) && !isActionLoading(item.id, 'cancel')"
              @click="emitCancel(item)"
            >
              <VIcon name="no-symbol" :size="18" />
            </VButton>
          </VTooltip>
        </div>
      </td>
    </tr>
  </VTable>
</template>
