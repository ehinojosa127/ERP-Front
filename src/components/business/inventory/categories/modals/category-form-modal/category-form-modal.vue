<script lang="ts" src="./category-form-modal.ts"></script>

<template>
  <VModal
    :model-value="modelValue"
    :title="title"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <VForm :submitting="isSubmitting" @submit="handleSubmit">
      <VAlert v-if="formError" :message="formError" />

      <VInput
        id="category-name"
        v-model="form.name"
        label="Nombre"
        name="name"
        placeholder="Textiles"
        required
        :disabled="isSubmitting"
        :error="fieldErrors.name"
      />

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
</template>
