<script lang="ts" src="./DashboardView.ts"></script>

<template>
  <VPageLayout
    title="Dashboard"
    description="Indicadores de operación para la toma de decisiones."
  >
    <div v-if="isLoading" class="text-sm text-muted">Cargando métricas…</div>

    <div v-else-if="errorMessage" class="flex flex-col gap-2">
      <VAlert :message="errorMessage" />
      <div>
        <VButton size="sm" variant="secondary" @click="refetch">
          Reintentar
        </VButton>
      </div>
    </div>

    <template v-else-if="summary">
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <VCard>
          <p class="text-xs uppercase tracking-wide text-muted">Ingresos</p>
          <p class="mt-1.5 text-xl font-semibold tabular-nums text-foreground">
            {{ formatCurrency(summary.kpis.income) }}
          </p>
          <p class="text-xs text-muted">Últimos 6 meses (pagos de pedidos)</p>
        </VCard>
        <VCard>
          <p class="text-xs uppercase tracking-wide text-muted">Egresos</p>
          <p class="mt-1.5 text-xl font-semibold tabular-nums text-foreground">
            {{ formatCurrency(summary.kpis.expense) }}
          </p>
          <p class="text-xs text-muted">Últimos 6 meses (pagos de compras)</p>
        </VCard>
        <VCard>
          <p class="text-xs uppercase tracking-wide text-muted">Neto</p>
          <p class="mt-1.5 text-xl font-semibold tabular-nums text-foreground">
            {{ formatCurrency(summary.kpis.net) }}
          </p>
          <p class="text-xs text-muted">Ingresos − egresos</p>
        </VCard>
        <VCard>
          <p class="text-xs uppercase tracking-wide text-muted">
            Pedidos abiertos
          </p>
          <p class="mt-1.5 text-xl font-semibold tabular-nums text-foreground">
            {{ summary.kpis.openOrders }}
          </p>
          <p class="text-xs text-muted">
            {{ summary.kpis.lowStockCount }} productos con stock bajo
          </p>
        </VCard>
      </div>

      <div class="grid gap-4 lg:grid-cols-2">
        <VCard title="Ingresos vs egresos" subtitle="Últimos 6 meses">
          <div
            v-if="summary.incomeVsExpense.length === 0"
            class="text-sm text-muted"
          >
            Sin movimientos registrados en el período.
          </div>
          <ul v-else class="flex flex-col gap-3">
            <li
              v-for="point in summary.incomeVsExpense"
              :key="point.period"
              class="grid gap-1"
            >
              <div class="flex items-center justify-between text-xs text-muted">
                <span>{{ point.period }}</span>
                <span class="tabular-nums">
                  {{ formatCurrency(point.income) }} /
                  {{ formatCurrency(point.expense) }}
                </span>
              </div>
              <div class="flex h-2 overflow-hidden rounded bg-surface-muted">
                <span
                  class="h-full bg-emerald-500/80"
                  :style="{
                    width: barWidth(point.income, maxIncomeExpense),
                  }"
                />
                <span
                  class="h-full bg-rose-500/70"
                  :style="{
                    width: barWidth(point.expense, maxIncomeExpense),
                  }"
                />
              </div>
            </li>
          </ul>
          <p class="mt-3 text-xs text-muted">
            Verde: ingresos · Rojo: egresos
          </p>
        </VCard>

        <VCard title="Pedidos por estado">
          <ul
            v-if="summary.ordersByStatus.some((item) => item.count > 0)"
            class="flex flex-col gap-3"
          >
            <li
              v-for="item in summary.ordersByStatus"
              :key="item.status"
              class="grid gap-1"
            >
              <div class="flex justify-between text-sm">
                <span>{{ orderStatusLabel(item.status) }}</span>
                <span class="tabular-nums text-muted">{{ item.count }}</span>
              </div>
              <div class="h-2 rounded bg-surface-muted">
                <div
                  class="h-full rounded bg-accent/80"
                  :style="{ width: barWidth(item.count, maxOrderStatus) }"
                />
              </div>
            </li>
          </ul>
          <p v-else class="text-sm text-muted">Aún no hay pedidos.</p>
        </VCard>

        <VCard title="Productos más vendidos" subtitle="Por cantidad">
          <ul
            v-if="summary.topSellingProducts.length > 0"
            class="flex flex-col gap-3"
          >
            <li
              v-for="item in summary.topSellingProducts"
              :key="item.productId"
              class="grid gap-1"
            >
              <div class="flex justify-between gap-2 text-sm">
                <span class="truncate">{{ item.productName }}</span>
                <span class="shrink-0 tabular-nums text-muted">
                  {{ item.quantity }}
                </span>
              </div>
              <div class="h-2 rounded bg-surface-muted">
                <div
                  class="h-full rounded bg-sky-500/80"
                  :style="{ width: barWidth(item.quantity, maxTopProduct) }"
                />
              </div>
            </li>
          </ul>
          <p v-else class="text-sm text-muted">
            Sin ventas de productos de inventario en el período.
          </p>
        </VCard>

        <!-- OCULTO_FACTURACION_ELECTRONICA: resumen electrónico conservado. -->
        <VCard
          v-if="SHOW_ELECTRONIC_BILLING && summary.billing"
          title="Facturación electrónica"
          subtitle="Documentos SUNAT vía BillingService"
        >
          <p v-if="summary.billing.unavailable" class="text-sm text-muted">
            El servicio de facturación no está disponible temporalmente.
          </p>
          <ul v-else class="grid gap-2 text-sm sm:grid-cols-2">
            <li class="flex justify-between gap-2">
              <span class="text-muted">Emitidos</span>
              <span class="tabular-nums font-medium">
                {{ summary.billing.issued ?? '—' }}
              </span>
            </li>
            <li class="flex justify-between gap-2">
              <span class="text-muted">Aceptados</span>
              <span class="tabular-nums font-medium">
                {{ summary.billing.accepted ?? '—' }}
              </span>
            </li>
            <li class="flex justify-between gap-2">
              <span class="text-muted">Rechazados</span>
              <span class="tabular-nums font-medium text-[var(--color-danger)]">
                {{ summary.billing.rejected ?? '—' }}
              </span>
            </li>
            <li class="flex justify-between gap-2">
              <span class="text-muted">Pendientes</span>
              <span class="tabular-nums font-medium">
                {{ summary.billing.pending ?? '—' }}
              </span>
            </li>
          </ul>
        </VCard>

        <VCard title="Stock bajo" subtitle="≤ 5 unidades">
          <ul
            v-if="summary.lowStockProducts.length > 0"
            class="divide-y divide-border-default"
          >
            <li
              v-for="item in summary.lowStockProducts"
              :key="item.id"
              class="flex items-center justify-between gap-3 py-2 text-sm"
            >
              <div class="min-w-0">
                <p class="truncate font-medium text-foreground">
                  {{ item.name }}
                </p>
                <p class="truncate text-xs text-muted">{{ item.sku }}</p>
              </div>
              <span class="tabular-nums text-[var(--color-danger)]">
                {{ item.stock }}
              </span>
            </li>
          </ul>
          <p v-else class="text-sm text-muted">
            No hay productos con stock bajo.
          </p>
        </VCard>
      </div>
    </template>

    <VEmptyState
      v-else
      title="Sin datos"
      description="No se pudo cargar el resumen del negocio."
    />
  </VPageLayout>
</template>
