<script lang="ts" src="./purchase-form-modal.ts"></script>

<template>
  <VModal
    :model-value="modelValue"
    title="Nueva compra"
    size="xl"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <VForm :submitting="isSubmitting" @submit="handleSubmit">
      <VAlert v-if="formError" :message="formError" />

      <div class="grid gap-4 sm:grid-cols-2">
        <div class="flex flex-col gap-1.5">
          <div class="flex h-5 items-center gap-1">
            <span class="text-sm font-normal leading-none text-foreground">
              Proveedor
              <span class="text-[var(--color-danger)]">*</span>
            </span>
            <VFieldAddButton
              label="Crear proveedor"
              :permission="createSupplierPermission"
              :disabled="isSubmitting"
              @click="openCreateSupplier"
            />
          </div>
          <VSelect
            searchable
            id="purchase-supplier"
            v-model="form.supplierId"
            name="supplier_id"
            placeholder="Selecciona un proveedor"
            required
            :options="supplierOptions"
            :disabled="isSubmitting"
            :error="fieldErrors.supplierId"
          />
        </div>

        <VInput
          id="purchase-date"
          v-model="form.purchaseDate"
          label="Fecha de compra"
          type="date"
          name="purchase_date"
          required
          :disabled="isSubmitting"
          :error="fieldErrors.purchaseDate"
        />

        <VTextarea
          id="purchase-observations"
          v-model="form.observations"
          label="Observaciones"
          name="observations"
          placeholder="Opcional"
          :disabled="isSubmitting"
          class="sm:col-span-2"
        />
      </div>

      <section
        v-permission="purchasesDocumentsPermission"
        class="mt-4 flex flex-col gap-3 rounded-lg border border-dashed border-border-default p-3"
      >
        <h3 class="text-sm font-semibold text-foreground">
          Comprobante del proveedor (opcional)
        </h3>
        <div class="grid gap-3 sm:grid-cols-2">
          <VInput
            id="purchase-document-type"
            v-model="form.documentType"
            label="Tipo"
            name="document_type"
            placeholder="Factura, boleta…"
            :disabled="isSubmitting"
          />
          <VInput
            id="purchase-document-series"
            v-model="form.documentSeries"
            label="Serie"
            name="document_series"
            :disabled="isSubmitting"
          />
          <VInput
            id="purchase-document-number"
            v-model="form.documentNumber"
            label="Número"
            name="document_number"
            :disabled="isSubmitting"
          />
          <VInput
            id="purchase-document-date"
            v-model="form.documentIssueDate"
            label="Fecha emisión"
            type="date"
            name="document_issue_date"
            :disabled="isSubmitting"
          />
          <VInput
            id="purchase-document-amount"
            v-model="form.documentAmount"
            label="Monto"
            type="number"
            name="document_amount"
            min="0"
            step="0.01"
            :disabled="isSubmitting"
          />
          <VFileUpload
            id="purchase-document-file"
            class="sm:col-span-2"
            label="Archivo (PDF, JPG, PNG)"
            :file-name="documentFileLabel"
            :disabled="isSubmitting"
            @change="onDocumentFileChange"
          />
          <VTextarea
            id="purchase-document-observations"
            v-model="form.documentObservations"
            class="sm:col-span-2"
            label="Observaciones del comprobante"
            name="document_observations"
            :disabled="isSubmitting"
          />
        </div>
      </section>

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
          class="grid gap-3 rounded-lg border border-border-default p-3 lg:grid-cols-[1.4fr_0.7fr_0.7fr_0.8fr_auto]"
        >
          <div class="flex flex-col gap-1.5">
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
              searchable
              :id="`purchase-product-${detail.localId}`"
              v-model="detail.productId"
              :name="`product_${detail.localId}`"
              placeholder="Selecciona"
              :options="productOptions"
              :disabled="isSubmitting"
            />
            <p
              v-if="productAttributesLabel(detail.productId)"
              class="text-xs text-muted"
            >
              Atributos: {{ productAttributesLabel(detail.productId) }}
            </p>
          </div>
          <VInput
            :id="`purchase-quantity-${detail.localId}`"
            v-model="detail.quantity"
            label="Cantidad"
            type="number"
            :name="`quantity_${detail.localId}`"
            :disabled="isSubmitting"
          />
          <VInput
            :id="`purchase-unit-cost-${detail.localId}`"
            v-model="detail.unitCost"
            label="Costo unitario"
            type="number"
            :name="`unit_cost_${detail.localId}`"
            :disabled="isSubmitting"
          />
          <div class="flex flex-col gap-1.5">
            <span class="text-sm font-normal text-foreground">Subtotal</span>
            <span class="flex h-10 items-center text-sm tabular-nums text-muted">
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
          Crear compra
        </VButton>
      </div>
    </template>
  </VModal>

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
