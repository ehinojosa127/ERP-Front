<script lang="ts" src="./movement.ts"></script>

<template>
  <section class="flex flex-col gap-4">
    <div
      class="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <div class="text-center sm:text-left">
        <h2 class="text-lg font-semibold text-foreground">Kardex</h2>
        <p class="text-sm text-muted">
          Consulta de movimientos. No se permiten altas manuales.
        </p>
      </div>
      <div
        class="flex w-full flex-wrap items-center justify-center gap-2 sm:w-auto sm:justify-end"
      >
        <VInput
          id="movements-search"
          v-model="search"
          type="search"
          name="search"
          placeholder="Buscar por producto, SKU o referencia"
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
      </div>
    </div>

    <VDataState
      :status="listStatus"
      :error-message="errorMessage"
      empty-title="Sin movimientos"
      empty-description="Los movimientos aparecen al registrar compras en almacén."
      loading-label="Cargando kardex…"
      @retry="handleRetry"
    >
      <div class="flex flex-col gap-4">
        <MovementTable
          :movements="movements"
          :type="typeValue"
          :type-options="typeOptions"
          :type-active="isTypeFilterActive"
          :date-from="dateFromDraft"
          :date-to="dateToDraft"
          :date-active="isDateFilterActive"
          @update:type="typeValue = $event"
          @update:date-from="dateFromDraft = $event"
          @update:date-to="dateToDraft = $event"
          @apply-date="applyDateFilter"
          @clear-type="clearTypeFilter"
          @clear-date="clearDateFilter"
        />

        <VPagination
          :current-page="currentPage"
          :total-pages="totalPages"
          :total-items="totalItems"
          @update:current-page="setPage"
        />
      </div>
    </VDataState>
  </section>
</template>
