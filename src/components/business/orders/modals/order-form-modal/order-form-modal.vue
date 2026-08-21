<script lang="ts" src="./order-form-modal.ts"></script>

<template>
  <VModal
    :model-value="modelValue"
    :title="title"
    size="xl"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <VForm :submitting="isSubmitting" @submit="handleSubmit">
      <VAlert v-if="formError" :message="formError" />
      <VAlert v-if="billingNotice" :message="billingNotice" />

      <div class="grid gap-4 sm:grid-cols-2">
        <div class="flex flex-col gap-1.5">
          <div class="flex h-5 items-center gap-1">
            <span class="text-sm font-normal leading-none text-foreground">
              Cliente
              <span class="text-[var(--color-danger)]">*</span>
            </span>
            <VFieldAddButton
              label="Crear cliente"
              :permission="createCustomerPermission"
              :disabled="isSubmitting"
              @click="openCreateCustomer"
            />
          </div>
          <VSelect
            id="order-customer"
            v-model="form.customerId"
            name="customer_id"
            placeholder="Selecciona un cliente"
            required
            :options="customerOptions"
            :disabled="isSubmitting"
            :error="fieldErrors.customerId"
          />
        </div>

        <VInput
          id="order-date"
          v-model="form.orderDate"
          label="Fecha del pedido"
          type="date"
          name="order_date"
          required
          :disabled="isSubmitting"
          :error="fieldErrors.orderDate"
        />

        <VSelect
          v-if="!isEditing && canIssueDocument"
          id="order-document-kind"
          v-model="form.documentKind"
          label="Tipo de comprobante"
          name="document_kind"
          :options="documentKindOptions"
          :disabled="isSubmitting || !canSubmitBilling"
          required
          :hint="
            !canSubmitBilling
              ? 'Sin permiso de emisión solo puedes registrar una nota de venta.'
              : 'La nota de venta es interna. Boleta y factura se envían a SUNAT.'
          "
        />

        <VTextarea
          id="order-observations"
          v-model="form.observations"
          label="Observaciones"
          name="observations"
          placeholder="Opcional"
          :disabled="isSubmitting"
          class="sm:col-span-2"
        />
      </div>

      <div class="mt-4 flex flex-col gap-3">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-sm font-semibold text-foreground">
            Detalle de productos
          </h3>
          <VButton
            type="button"
            variant="secondary"
            size="sm"
            :disabled="isSubmitting"
            @click="addDetail"
          >
            <VIcon name="plus" :size="16" />
            Agregar producto
          </VButton>
        </div>

        <VAlert v-if="fieldErrors.details" :message="fieldErrors.details" />

        <div
          v-for="detail in form.details"
          :key="detail.localId"
          class="grid gap-3 rounded-lg border border-border-default p-3"
        >
          <div class="grid gap-3 lg:grid-cols-2">
            <VSelect
              :id="`order-fulfillment-${detail.localId}`"
              v-model="detail.fulfillmentType"
              label="Cumplimiento"
              :name="`fulfillment_${detail.localId}`"
              :options="fulfillmentOptions"
              :disabled="isSubmitting"
              @update:model-value="onFulfillmentChange(detail)"
            />

            <div
              v-if="detail.fulfillmentType === FULFILLMENT_TYPE.SUPPLIER"
              class="flex flex-col gap-1.5"
            >
              <div class="flex h-5 items-center gap-1">
                <span class="text-sm font-normal leading-none text-foreground">
                  Proveedor
                </span>
                <VFieldAddButton
                  label="Crear proveedor"
                  :permission="createSupplierPermission"
                  :disabled="isSubmitting"
                  @click="openCreateSupplier(detail.localId)"
                />
              </div>
              <VSelect
                :id="`order-supplier-${detail.localId}`"
                v-model="detail.supplierId"
                :name="`supplier_${detail.localId}`"
                placeholder="Selecciona un proveedor"
                :options="supplierOptions"
                :disabled="isSubmitting"
              />
            </div>
          </div>

          <div class="grid gap-3 lg:grid-cols-[1.4fr_0.7fr_0.7fr_0.8fr_auto]">
            <div class="flex flex-col gap-1.5">
              <template v-if="!detail.useExternalProduct">
                <div class="flex h-5 items-center gap-1">
                  <span class="text-sm font-normal leading-none text-foreground"
                    >Producto</span
                  >
                  <VFieldAddButton
                    label="Crear producto"
                    :permission="createProductPermission"
                    :disabled="isSubmitting"
                    @click="openCreateProduct(detail.localId)"
                  />
                </div>
                <VSelect
                  :id="`order-product-${detail.localId}`"
                  v-model="detail.productId"
                  :name="`product_${detail.localId}`"
                  placeholder="Selecciona"
                  :options="productOptions"
                  :disabled="isSubmitting"
                  @update:model-value="onProductChange(detail)"
                />
              </template>
              <VInput
                v-else
                :id="`order-product-name-${detail.localId}`"
                v-model="detail.productName"
                label="Nombre del producto"
                :name="`product_name_${detail.localId}`"
                placeholder="Producto externo"
                :disabled="isSubmitting"
              />
              <p
                v-if="
                  !detail.useExternalProduct &&
                  productAttributesLabel(detail.productId)
                "
                class="text-xs text-muted"
              >
                Atributos: {{ productAttributesLabel(detail.productId) }}
              </p>
              <p
                v-if="
                  !detail.useExternalProduct &&
                  productStockLabel(detail.productId)
                "
                class="text-xs text-muted"
              >
                {{ productStockLabel(detail.productId) }}
              </p>
              <VButton
                v-if="detail.fulfillmentType === FULFILLMENT_TYPE.SUPPLIER"
                type="button"
                variant="ghost"
                size="sm"
                class="self-start"
                :disabled="isSubmitting"
                @click="toggleExternalProduct(detail)"
              >
                <VIcon name="plus" :size="14" />
                {{
                  detail.useExternalProduct
                    ? 'Usar producto del catálogo'
                    : 'Usar nombre externo'
                }}
              </VButton>
            </div>
            <VInput
              :id="`order-quantity-${detail.localId}`"
              v-model="detail.quantity"
              label="Cantidad"
              type="number"
              :name="`quantity_${detail.localId}`"
              :disabled="isSubmitting"
            />
            <VInput
              :id="`order-unit-price-${detail.localId}`"
              v-model="detail.unitPrice"
              label="Precio unitario"
              type="number"
              :name="`unit_price_${detail.localId}`"
              :disabled="isSubmitting"
            />
            <div class="flex flex-col gap-1.5">
              <span class="text-sm font-medium text-foreground">Subtotal</span>
              <span
                class="flex h-10 items-center text-sm tabular-nums text-muted"
              >
                {{ formatCurrency(detailSubtotal(detail)) }}
              </span>
            </div>
            <div class="flex items-end">
              <VButton
                type="button"
                variant="secondary"
                size="sm"
                :disabled="isSubmitting || form.details.length <= 1"
                @click="removeDetail(detail.localId)"
              >
                <VIcon name="trash" :size="16" />
              </VButton>
            </div>
          </div>

          <VInput
            :id="`order-detail-observations-${detail.localId}`"
            v-model="detail.observations"
            label="Observaciones del detalle"
            :name="`detail_observations_${detail.localId}`"
            placeholder="Opcional"
            :disabled="isSubmitting"
          />
        </div>

        <div
          class="flex items-center justify-between rounded-lg bg-surface-muted px-3 py-2 text-sm"
        >
          <span class="font-medium text-foreground">Total estimado</span>
          <span class="font-semibold tabular-nums text-foreground">
            {{ formatCurrency(previewTotal) }}
          </span>
        </div>
      </div>
    </VForm>

    <template #footer>
      <div class="flex justify-end gap-2">
        <VButton variant="secondary" :disabled="isSubmitting" @click="close">
          Cancelar
        </VButton>
        <VButton
          type="button"
          :loading="isSubmitting"
          :disabled="!canSubmit || isSubmitting"
          @click="handleSubmit"
        >
          {{ submitLabel }}
        </VButton>
      </div>
    </template>
  </VModal>

  <CustomerFormModal
    v-model="isCustomerFormOpen"
    :customer="null"
    @saved="handleCustomerSaved"
  />
  <ProductFormModal
    v-model="isProductFormOpen"
    :product="null"
    @saved="handleProductSaved"
  />
  <SupplierFormModal
    v-model="isSupplierFormOpen"
    :supplier="null"
    @saved="handleSupplierSaved"
  />
</template>
