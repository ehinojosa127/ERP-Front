<script lang="ts" src="./order.ts"></script>

<template>
  <VPageLayout
    title="Pedidos"
    description="Gestiona pedidos, pagos y envíos de la cartera de clientes."
  >
    <template #actions>
      <div
        class="flex w-full flex-wrap items-center justify-center gap-2 sm:justify-end"
      >
        <VInput
          id="orders-search"
          v-model="search"
          type="search"
          name="search"
          placeholder="Buscar por número, cliente u observaciones"
          class="w-full sm:w-80"
        />
        <VButton
          v-if="hasAdvancedFilters"
          variant="secondary"
          size="sm"
          @click="clearAllAdvancedFilters"
        >
          Limpiar filtros
        </VButton>
        <VButton v-permission="createPermission" @click="openCreateForm">
          <VIcon name="plus" :size="18" />
          Nuevo pedido
        </VButton>
      </div>
    </template>

    <VAlert
      v-if="successMessage"
      variant="success"
      :message="successMessage"
      :duration="5000"
      @dismiss="successMessage = ''"
    />

    <VAlert
      v-if="actionError"
      :message="actionError"
      :duration="5000"
      @dismiss="actionError = ''"
    />

    <VDataState
      :status="listStatus"
      :error-message="errorMessage"
      empty-title="Sin pedidos"
      empty-description="No hay pedidos que coincidan con los filtros actuales."
      loading-label="Cargando pedidos…"
      @retry="handleRetry"
    >
      <template #empty-action>
        <VButton
          v-permission="createPermission"
          variant="secondary"
          size="sm"
          @click="openCreateForm"
        >
          Nuevo pedido
        </VButton>
      </template>

      <div class="flex flex-col gap-4">
        <OrderTable
          :orders="orders"
          :customer="customerValue"
          :customer-options="customerOptions"
          :customer-active="isCustomerFilterActive"
          :status="statusValue"
          :status-options="statusOptions"
          :status-active="isStatusFilterActive"
          :payment-status="paymentStatusValue"
          :payment-status-options="paymentStatusOptions"
          :payment-status-active="isPaymentStatusFilterActive"
          :date-from="dateFromDraft"
          :date-to="dateToDraft"
          :date-active="isDateFilterActive"
          :min-total="minTotalDraft"
          :max-total="maxTotalDraft"
          :total-active="isTotalFilterActive"
          @update:customer="customerValue = $event"
          @update:status="statusValue = $event"
          @update:payment-status="paymentStatusValue = $event"
          @update:date-from="dateFromDraft = $event"
          @update:date-to="dateToDraft = $event"
          @update:min-total="minTotalDraft = $event"
          @update:max-total="maxTotalDraft = $event"
          @apply-date="applyDateFilter"
          @apply-total="applyTotalFilter"
          @clear-customer="clearCustomerFilter"
          @clear-status="clearStatusFilter"
          @clear-payment-status="clearPaymentStatusFilter"
          @clear-date="clearDateFilter"
          @clear-total="clearTotalFilter"
          @view="openDetail"
          @manage="openActions"
          @edit="openEditForm"
          @cancel="askCancel"
        />

        <VPagination
          :current-page="currentPage"
          :total-pages="totalPages"
          :total-items="totalItems"
          @update:current-page="setPage"
        />
      </div>
    </VDataState>

    <OrderFormModal
      v-model="isFormOpen"
      :order="orderToEdit"
      @saved="handleSaved"
    />

    <OrderDetailModal v-model="isDetailOpen" :order="selectedOrder" />

    <OrderActionsModal
      v-model="isActionsOpen"
      :order="selectedOrder"
      @updated="handleUpdated"
    />

    <VConfirmDialog
      v-model="isConfirmOpen"
      title="Cancelar pedido"
      :message="cancelMessage"
      confirm-label="Cancelar pedido"
      destructive
      :loading="isCancelling"
      @confirm="confirmCancel"
    />
  </VPageLayout>
</template>
