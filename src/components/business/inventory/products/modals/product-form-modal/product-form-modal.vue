<script lang="ts" src="./product-form-modal.ts"></script>

<template>
  <VModal
    :model-value="modelValue"
    :title="title"
    size="xl"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <VForm :submitting="isSubmitting" @submit="handleSubmit">
      <VAlert v-if="formError" :message="formError" />

      <div
        v-if="isEditing"
        class="mb-4 grid gap-2 rounded-lg bg-surface-muted px-3 py-3 text-sm sm:grid-cols-2"
      >
        <p>
          <span class="text-muted">SKU: </span>
          <span class="font-medium tabular-nums text-foreground">{{
            skuLabel
          }}</span>
        </p>
        <p>
          <span class="text-muted">Stock: </span>
          <span class="font-medium tabular-nums text-foreground">{{
            stockLabel
          }}</span>
        </p>
      </div>

      <div class="grid gap-4 sm:grid-cols-2">
        <VInput
          id="product-name"
          v-model="form.name"
          label="Nombre"
          name="name"
          placeholder="Falda Andina"
          required
          :disabled="isSubmitting"
          :error="fieldErrors.name"
          class="sm:col-span-2"
        />

        <VTextarea
          id="product-description"
          v-model="form.description"
          label="Descripción"
          name="description"
          placeholder="Descripción del producto"
          :disabled="isSubmitting"
          class="sm:col-span-2"
        />

        <VInput
          id="product-sale-price"
          v-model="form.salePrice"
          label="Precio de venta"
          type="number"
          name="sale_price"
          placeholder="0.00"
          required
          :disabled="isSubmitting"
          :error="fieldErrors.salePrice"
        />

        <div class="flex flex-col gap-1.5">
          <div class="flex h-5 items-center gap-1">
            <span class="text-sm font-normal leading-none text-foreground">
              Categoría
              <span class="text-[var(--color-danger)]">*</span>
            </span>
            <VFieldAddButton
              label="Crear categoría"
              :permission="createCategoryPermission"
              :disabled="isSubmitting"
              @click="openCreateCategory"
            />
          </div>
          <VSelect
            searchable
            id="product-category"
            v-model="form.categoryId"
            name="category_id"
            placeholder="Selecciona una categoría"
            required
            :options="categoryOptions"
            :disabled="isSubmitting"
            :error="fieldErrors.categoryId"
          />
        </div>
      </div>

      <div class="mt-4 flex flex-col gap-3">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-sm font-semibold text-foreground">
            Atributos del producto
          </h3>
          <VButton
            type="button"
            variant="secondary"
            size="sm"
            :disabled="isSubmitting"
            @click="addDetail"
          >
            <VIcon name="plus" :size="16" />
            Agregar atributo
          </VButton>
        </div>

        <VAlert v-if="fieldErrors.details" :message="fieldErrors.details" />

        <div
          v-if="form.details.length === 0"
          class="rounded-lg border border-dashed border-border-default px-3 py-4 text-sm text-muted"
        >
          Sin atributos. Puedes agregarlos ahora o más tarde.
        </div>

        <div
          v-for="detail in form.details"
          :key="detail.localId"
          class="grid gap-3 rounded-lg border border-border-default p-3 sm:grid-cols-[1fr_1fr_auto]"
        >
          <div class="flex flex-col gap-1.5">
            <div class="flex h-5 items-center gap-1">
              <span class="text-sm font-normal leading-none text-foreground"
                >Atributo</span
              >
              <VFieldAddButton
                label="Crear atributo"
                :permission="createAttributePermission"
                :disabled="isSubmitting"
                @click="openCreateAttribute(detail.localId)"
              />
            </div>
            <VSelect
              searchable
              :id="`product-detail-attribute-${detail.localId}`"
              v-model="detail.attributeId"
              :name="`attribute_${detail.localId}`"
              placeholder="Selecciona"
              :options="attributeOptions"
              :disabled="isSubmitting"
            />
          </div>
          <VInput
            :id="`product-detail-value-${detail.localId}`"
            v-model="detail.value"
            label="Valor"
            :name="`value_${detail.localId}`"
            placeholder="M / Azul / 4"
            :disabled="isSubmitting"
          />
          <div class="flex items-end">
            <VButton
              type="button"
              variant="secondary"
              size="sm"
              :disabled="isSubmitting"
              @click="removeDetail(detail.localId)"
            >
              <VIcon name="trash" :size="16" />
            </VButton>
          </div>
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

  <CategoryFormModal
    v-model="isCategoryFormOpen"
    :category="null"
    @saved="handleCategorySaved"
  />
  <AttributeFormModal
    v-model="isAttributeFormOpen"
    :attribute="null"
    @saved="handleAttributeSaved"
  />
</template>
