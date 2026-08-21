<script lang="ts" src="./purchase.ts"></script>

<template>
  <section class="flex flex-col gap-4">
    <div
      class="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <h2 class="text-center text-lg font-semibold text-foreground sm:text-left">
        Compras
      </h2>
      <div
        class="flex w-full flex-wrap items-center justify-center gap-2 sm:w-auto sm:justify-end"
      >
        <VInput
          id="purchases-search"
          v-model="search"
          type="search"
          name="search"
          placeholder="Buscar por número, proveedor u observaciones"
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
          Nueva compra
        </VButton>
      </div>
    </div>

    <VAlert
      v-if="successMessage"
      variant="success"
      :message="successMessage"
      :duration="5000"
      @dismiss="successMessage = ''"
    />

    <VDataState
      :status="listStatus"
      :error-message="errorMessage"
      empty-title="Sin compras"
      empty-description="No hay compras que coincidan con los filtros actuales."
      loading-label="Cargando compras…"
      @retry="handleRetry"
    >
      <template #empty-action>
        <VButton
          v-permission="createPermission"
          variant="secondary"
          size="sm"
          @click="openCreateForm"
        >
          Nueva compra
        </VButton>
      </template>

      <div class="flex flex-col gap-4">
        <PurchaseTable
          :purchases="purchases"
          :supplier="supplierValue"
          :supplier-options="supplierOptions"
          :supplier-active="isSupplierFilterActive"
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
          @update:supplier="supplierValue = $event"
          @update:status="statusValue = $event"
          @update:payment-status="paymentStatusValue = $event"
          @update:date-from="dateFromDraft = $event"
          @update:date-to="dateToDraft = $event"
          @update:min-total="minTotalDraft = $event"
          @update:max-total="maxTotalDraft = $event"
          @apply-date="applyDateFilter"
          @apply-total="applyTotalFilter"
          @clear-supplier="clearSupplierFilter"
          @clear-status="clearStatusFilter"
          @clear-payment-status="clearPaymentStatusFilter"
          @clear-date="clearDateFilter"
          @clear-total="clearTotalFilter"
          @view="openDetail"
          @manage="openActions"
        />

        <VPagination
          :current-page="currentPage"
          :total-pages="totalPages"
          :total-items="totalItems"
          @update:current-page="setPage"
        />
      </div>
    </VDataState>

    <PurchaseFormModal v-model="isFormOpen" @saved="handleSaved" />

    <PurchaseDetailModal v-model="isDetailOpen" :purchase="selectedPurchase" />

    <PurchaseActionsModal
      v-model="isActionsOpen"
      :purchase="selectedPurchase"
      @updated="handleUpdated"
    />
  </section>
</template>
