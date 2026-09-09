<script lang="ts" src="./order-detail-modal.ts"></script>

<template>
  <VModal
    :model-value="modelValue"
    title="Detalle de pedido"
    size="lg"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <div v-if="order" class="flex flex-col gap-5">
      <div class="grid gap-3 sm:grid-cols-2">
        <div>
          <p class="text-xs font-medium uppercase tracking-wide text-muted">
            Número
          </p>
          <p class="text-sm font-semibold tabular-nums">
            {{ order.orderNumber }}
          </p>
        </div>
        <div>
          <p class="text-xs font-medium uppercase tracking-wide text-muted">
            Cliente
          </p>
          <p class="text-sm">{{ customerLabel }}</p>
        </div>
        <div>
          <p class="text-xs font-medium uppercase tracking-wide text-muted">
            Fecha
          </p>
          <p class="text-sm">{{ formatDate(order.orderDate) }}</p>
        </div>
        <div>
          <p class="text-xs font-medium uppercase tracking-wide text-muted">
            Estado
          </p>
          <VBadge :variant="ORDER_STATUS_BADGE[order.status]">
            {{ ORDER_STATUS_LABELS[order.status] }}
          </VBadge>
        </div>
        <div>
          <p class="text-xs font-medium uppercase tracking-wide text-muted">
            Estado de pago
          </p>
          <VBadge :variant="PAYMENT_STATUS_BADGE[order.paymentStatus]">
            {{ PAYMENT_STATUS_LABELS[order.paymentStatus] }}
          </VBadge>
        </div>
        <div>
          <p class="text-xs font-medium uppercase tracking-wide text-muted">
            Total
          </p>
          <p class="text-sm font-semibold tabular-nums">
            {{ formatCurrency(order.totalAmount) }}
          </p>
        </div>
        <div class="sm:col-span-2">
          <p class="text-xs font-medium uppercase tracking-wide text-muted">
            Observaciones
          </p>
          <p class="text-sm">{{ order.observations || '—' }}</p>
        </div>
      </div>

      <p
        v-if="isCancelled"
        class="rounded-lg border border-[var(--color-danger)]/30 bg-[var(--color-danger)]/8 px-3 py-2 text-sm text-foreground"
      >
        Este pedido está cancelado. Solo puedes consultar el detalle; no se
        permiten ediciones ni pagos.
      </p>

      <section v-if="!isCancelled" class="flex flex-col gap-3">
        <h3 class="text-sm font-semibold text-foreground">
          Flujo del pedido
        </h3>
        <ol class="grid gap-2 sm:grid-cols-4">
          <li
            v-for="status in ORDER_STATUS_FLOW"
            :key="status"
            class="rounded-lg border px-3 py-2 text-center text-xs font-medium"
            :class="{
              'border-accent bg-accent/10 text-foreground':
                orderStatusStepState(status) === 'current',
              'border-border-default bg-surface-muted text-muted':
                orderStatusStepState(status) === 'done',
              'border-border-default text-muted opacity-60':
                orderStatusStepState(status) === 'upcoming',
            }"
          >
            {{ ORDER_STATUS_LABELS[status] }}
          </li>
        </ol>
      </section>

      <section v-if="order.shipment" class="flex flex-col gap-3">
        <h3 class="text-sm font-semibold text-foreground">
          Flujo del envío
        </h3>
        <ol class="grid gap-2 sm:grid-cols-4">
          <li
            v-for="status in SHIPMENT_STATUS_FLOW"
            :key="status"
            class="rounded-lg border px-3 py-2 text-center text-xs font-medium"
            :class="{
              'border-accent bg-accent/10 text-foreground':
                shipmentStatusStepState(status) === 'current',
              'border-border-default bg-surface-muted text-muted':
                shipmentStatusStepState(status) === 'done',
              'border-border-default text-muted opacity-60':
                shipmentStatusStepState(status) === 'upcoming',
            }"
          >
            {{ SHIPMENT_STATUS_LABELS[status] }}
          </li>
        </ol>

        <div class="grid gap-3 rounded-lg border border-border-default p-3 sm:grid-cols-2">
          <div>
            <p class="text-xs font-medium uppercase tracking-wide text-muted">
              Agencia
            </p>
            <p class="text-sm">{{ order.shipment.agency }}</p>
          </div>
          <div>
            <p class="text-xs font-medium uppercase tracking-wide text-muted">
              Destino
            </p>
            <p class="text-sm">{{ order.shipment.destination }}</p>
          </div>
          <div>
            <p class="text-xs font-medium uppercase tracking-wide text-muted">
              Agencia destino
            </p>
            <p class="text-sm">{{ order.shipment.agencyDestination }}</p>
          </div>
          <div>
            <p class="text-xs font-medium uppercase tracking-wide text-muted">
              Clave de envío
            </p>
            <p class="text-sm tabular-nums">{{ order.shipment.shippingKey }}</p>
          </div>
          <div>
            <p class="text-xs font-medium uppercase tracking-wide text-muted">
              Fecha de envío
            </p>
            <p class="text-sm">{{ formatDate(order.shipment.shipmentDate) }}</p>
          </div>
          <div>
            <p class="text-xs font-medium uppercase tracking-wide text-muted">
              Fecha estimada de entrega
            </p>
            <p class="text-sm">
              {{
                order.shipment.deliveryDate
                  ? formatDate(order.shipment.deliveryDate)
                  : '—'
              }}
            </p>
          </div>
          <div>
            <p class="text-xs font-medium uppercase tracking-wide text-muted">
              Estado envío
            </p>
            <VBadge :variant="SHIPMENT_STATUS_BADGE[order.shipment.status]">
              {{ SHIPMENT_STATUS_LABELS[order.shipment.status] }}
            </VBadge>
          </div>
          <div v-if="order.shipment.hasReceipt" class="sm:col-span-2">
            <p class="text-xs font-medium uppercase tracking-wide text-muted">
              Comprobante de envío
            </p>
            <p class="text-sm text-foreground">
              {{ order.shipment.receiptFileName }}
            </p>
            <div class="mt-2 flex flex-wrap gap-2">
              <VButton
                v-if="canPreviewShipmentReceipt"
                size="sm"
                variant="ghost"
                @click="openShipmentReceiptPreview"
              >
                Ver
              </VButton>
              <VButton
                size="sm"
                variant="ghost"
                @click="downloadShipmentReceipt"
              >
                Descargar
              </VButton>
            </div>
          </div>
        </div>
      </section>

      <section class="flex flex-col gap-2">
        <h3 class="text-sm font-semibold text-foreground">Productos</h3>
        <VTable striped>
          <template #head>
            <tr class="text-xs font-medium uppercase tracking-wide text-muted">
              <th class="px-4 py-2.5 text-left">Producto</th>
              <th class="px-4 py-2.5 text-left">Cumplimiento</th>
              <th class="px-4 py-2.5 text-left">Cantidad</th>
              <th class="px-4 py-2.5 text-left">P. unit.</th>
              <th class="px-4 py-2.5 text-left">Subtotal</th>
            </tr>
          </template>
          <tr v-for="detail in order.details" :key="detail.id">
            <td class="px-4 py-2.5 text-foreground">
              <div>{{ detail.displayName }}</div>
              <p v-if="detailSkuLabel(detail)" class="text-xs text-muted">
                SKU: {{ detailSkuLabel(detail) }}
              </p>
              <p
                v-if="detailAttributesLabel(detail)"
                class="text-xs text-muted"
              >
                {{ detailAttributesLabel(detail) }}
              </p>
              <p
                v-if="detail.fulfillmentType && detail.supplierId"
                class="text-xs text-muted"
              >
                Proveedor: {{ detailSupplierLabel(detail.supplier) }}
              </p>
            </td>
            <td class="px-4 py-2.5 text-muted">
              {{ FULFILLMENT_TYPE_LABELS[detail.fulfillmentType] }}
            </td>
            <td class="px-4 py-2.5 tabular-nums text-foreground">
              {{ detail.quantity }}
            </td>
            <td class="px-4 py-2.5 tabular-nums text-foreground">
              {{ formatCurrency(detail.unitPrice) }}
            </td>
            <td class="px-4 py-2.5 tabular-nums text-foreground">
              {{ formatCurrency(detail.subtotal) }}
            </td>
          </tr>
        </VTable>
      </section>

      <section class="grid gap-2 rounded-lg bg-surface-muted p-3 sm:grid-cols-2">
        <div class="flex justify-between gap-2 text-sm sm:block">
          <p class="text-muted">Total pedido</p>
          <p class="font-semibold tabular-nums">
            {{ formatCurrency(order.totalAmount) }}
          </p>
        </div>
        <div class="flex justify-between gap-2 text-sm sm:block">
          <p class="text-muted">Pagado</p>
          <p class="font-semibold tabular-nums">
            {{ formatCurrency(order.paidAmount) }}
          </p>
        </div>
        <div class="flex justify-between gap-2 text-sm sm:block">
          <p class="text-muted">Saldo pendiente</p>
          <p class="font-semibold tabular-nums">
            {{ formatCurrency(order.remainingAmount) }}
          </p>
        </div>
        <div class="flex justify-between gap-2 text-sm sm:block">
          <p class="text-muted">Estado de pago</p>
          <VBadge :variant="PAYMENT_STATUS_BADGE[order.paymentStatus]">
            {{ PAYMENT_STATUS_LABELS[order.paymentStatus] }}
          </VBadge>
        </div>
      </section>

      <OrderBillingSection :order-id="order.id" readonly />

      <section class="flex flex-col gap-2">
        <h3 class="text-sm font-semibold text-foreground">Pagos registrados</h3>
        <PaymentHistoryList
          v-if="order.payments.length > 0"
          :payments="order.payments"
          entity-type="order"
          :entity-id="order.id"
        />
        <p v-else class="text-sm text-muted">Aún no hay pagos registrados.</p>
      </section>
    </div>
  </VModal>

  <FilePreviewModal
    v-model="isShipmentReceiptPreviewOpen"
    :url="shipmentReceiptPreviewUrl"
    :filename="shipmentReceiptPreviewFilename"
  />
</template>
