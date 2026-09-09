<script lang="ts" src="./order-actions-modal.ts"></script>

<template>
  <VModal
    :model-value="modelValue"
    title="Gestionar pedido"
    size="lg"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div v-if="order" class="flex flex-col gap-5">
      <VAlert v-if="actionError" :message="actionError" />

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
            Estado actual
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
      </div>

      <section class="flex flex-col gap-2">
        <h3 class="text-sm font-semibold text-foreground">
          Flujo del pedido
        </h3>
        <div class="flex flex-wrap gap-2">
          <VButton
            v-if="canPrepare"
            v-permission="preparePermission"
            size="sm"
            :disabled="isUpdatingStatus"
            @click="openPrepareConfirm"
          >
            Preparar pedido
          </VButton>
          <VButton
            v-if="canShip"
            v-permission="shipPermission"
            size="sm"
            :disabled="isUpdatingStatus"
            @click="openShipForm"
          >
            Enviar pedido
          </VButton>
          <VButton
            v-if="canClose"
            v-permission="closePermission"
            size="sm"
            variant="secondary"
            :disabled="isUpdatingStatus"
            @click="openCloseConfirm"
          >
            Cerrar pedido
          </VButton>
          <p
            v-else-if="closeBlockedByPayment"
            class="text-sm text-muted"
          >
            Completa el pago pendiente para poder cerrar el pedido.
          </p>
          <p
            v-if="!canPrepare && !canShip && !canClose && !closeBlockedByPayment"
            class="text-sm text-muted"
          >
            No hay transiciones de estado disponibles.
          </p>
        </div>
      </section>

      <section v-if="order.shipment" class="flex flex-col gap-2">
        <h3 class="text-sm font-semibold text-foreground">
          Seguimiento de envío
        </h3>
        <div class="grid gap-2 rounded-lg bg-surface-muted p-3 sm:grid-cols-2">
          <div class="text-sm">
            <p class="text-muted">Estado actual</p>
            <VBadge :variant="SHIPMENT_STATUS_BADGE[order.shipment.status]">
              {{ SHIPMENT_STATUS_LABELS[order.shipment.status] }}
            </VBadge>
          </div>
          <div class="text-sm">
            <p class="text-muted">Clave</p>
            <p class="font-medium tabular-nums">
              {{ order.shipment.shippingKey }}
            </p>
          </div>
          <div v-if="order.shipment.hasReceipt" class="text-sm sm:col-span-2">
            <p class="text-muted">Comprobante</p>
            <p class="font-medium">{{ order.shipment.receiptFileName }}</p>
          </div>
        </div>
        <div>
          <VButton
            v-if="canAdvanceShipment"
            v-permission="shipmentPermission"
            size="sm"
            :disabled="isUpdatingStatus"
            @click="openAdvanceShipmentConfirm"
          >
            {{ advanceShipmentLabel }}
          </VButton>
          <p v-else class="text-sm text-muted">
            El envío ya está en su estado final.
          </p>
        </div>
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
      </section>

      <section class="flex flex-col gap-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-sm font-semibold text-foreground">Pagos</h3>
          <VButton
            v-if="canRegisterPayment"
            v-permission="paymentsPermission"
            size="sm"
            @click="openPaymentModal"
          >
            Registrar pago
          </VButton>
        </div>

        <VAlert v-if="paymentError" :message="paymentError" />

        <p
          v-if="!canRegisterPayment && order.payments.length === 0"
          class="text-sm text-muted"
        >
          Este pedido ya está completamente pagado.
        </p>

        <PaymentHistoryList
          :payments="order.payments"
          entity-type="order"
          :entity-id="order.id"
          can-delete
          :deleting="isDeletingPayment"
          @delete="openDeletePaymentConfirm"
        />
      </section>
    </div>

    <VConfirmDialog
      v-model="isPrepareConfirmOpen"
      title="Preparar pedido"
      message="El pedido pasará a estado «En preparación». ¿Deseas continuar?"
      confirm-label="Preparar"
      :loading="isUpdatingStatus"
      @confirm="prepareOrder"
    />

    <VConfirmDialog
      v-model="isCloseConfirmOpen"
      title="Cerrar pedido"
      message="El pedido se marcará como cerrado. Esta acción no se puede deshacer."
      confirm-label="Cerrar pedido"
      :loading="isUpdatingStatus"
      @confirm="closeOrder"
    />

    <VConfirmDialog
      v-model="isAdvanceShipmentConfirmOpen"
      title="Actualizar envío"
      :message="advanceShipmentMessage"
      confirm-label="Confirmar"
      :loading="isUpdatingStatus"
      @confirm="advanceShipment"
    />

    <VConfirmDialog
      v-model="isDeletePaymentConfirmOpen"
      title="Eliminar pago"
      :message="deletePaymentMessage"
      confirm-label="Eliminar"
      destructive
      :loading="isDeletingPayment"
      @confirm="removePayment"
    />

    <VConfirmDialog
      v-model="isShipFormOpen"
      title="Enviar pedido"
      message="Se registrará el envío y se descontará el stock de los productos con cumplimiento desde inventario. Esta acción no se puede deshacer."
      confirm-label="Confirmar envío"
      :loading="isUpdatingStatus"
      @confirm="confirmShip"
    >
      <div class="mt-3 flex flex-col gap-3">
        <VAlert v-if="shipmentError" :message="shipmentError" />

        <VAutocomplete
          id="order-ship-agency"
          v-model="shipmentForm.agency"
          label="Agencia"
          name="agency"
          placeholder="Shalom"
          required
          :options="agencyOptions"
          :error="shipmentFieldErrors.agency"
        />

        <VInput
          id="order-ship-date"
          v-model="shipmentForm.shipmentDate"
          label="Fecha de envío"
          type="date"
          name="shipment_date"
          required
          :error="shipmentFieldErrors.shipmentDate"
        />

        <VInput
          id="order-ship-delivery-date"
          v-model="shipmentForm.deliveryDate"
          label="Fecha de entrega estimada"
          type="date"
          name="delivery_date"
        />

        <VInput
          id="order-ship-key"
          v-model="shipmentForm.shippingKey"
          label="Clave de envío"
          name="shipping_key"
          placeholder="1234"
          required
          hint="4 dígitos"
          :error="shipmentFieldErrors.shippingKey"
        />

        <VAutocomplete
          id="order-ship-destination"
          v-model="shipmentForm.destination"
          label="Destino"
          name="destination"
          placeholder="Lima"
          required
          :options="destinationOptions"
          :error="shipmentFieldErrors.destination"
        />

        <VAutocomplete
          id="order-ship-agency-destination"
          v-model="shipmentForm.agencyDestination"
          label="Agencia destino"
          name="agency_destination"
          placeholder="Agencia Centro"
          required
          :options="agencyOptions"
          :error="shipmentFieldErrors.agencyDestination"
        />

        <VFileUpload
          id="order-ship-receipt-file"
          label="Comprobante de envío"
          :file-name="shipmentForm.receiptFileLabel"
          :error="shipmentFieldErrors.receiptFile"
          @change="onShipmentReceiptChange"
        />

        <div v-if="canPreviewShipmentReceipt" class="flex justify-end">
          <VButton
            type="button"
            size="sm"
            variant="ghost"
            :disabled="isUpdatingStatus"
            @click="isShipmentReceiptPreviewOpen = true"
          >
            Ver comprobante seleccionado
          </VButton>
        </div>
      </div>
    </VConfirmDialog>

    <FilePreviewModal
      v-model="isShipmentReceiptPreviewOpen"
      :file="shipmentForm.receiptFile"
      :filename="shipmentForm.receiptFileLabel || 'comprobante-envio'"
    />

    <RegisterPaymentModal
      v-model="isPaymentModalOpen"
      :remaining-amount="order?.remainingAmount ?? 0"
      :loading="isRegisteringPayment"
      enable-billing
      :billing-options="paymentBillingOptions"
      :suggested-concept="suggestedPaymentConcept"
      @submit="registerPayment"
    />
  </VModal>
</template>
