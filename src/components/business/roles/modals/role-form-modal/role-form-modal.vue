<script lang="ts" src="./role-form-modal.ts"></script>

<template>
  <VModal :model-value="modelValue" :title="title" @update:model-value="close">
    <VForm :submitting="isSubmitting" @submit="handleSubmit">
      <VAlert v-if="formError" :message="formError" />

      <VInput
        id="role-name"
        v-model="form.name"
        label="Nombre del rol"
        name="name"
        autocomplete="off"
        placeholder="Administrador"
        required
        :disabled="isSubmitting"
        :error="fieldErrors.name"
      />

      <VTextarea
        id="role-description"
        v-model="form.description"
        label="Descripción"
        name="description"
        placeholder="Describe el alcance de este rol dentro de la organización."
        :rows="4"
        required
        :disabled="isSubmitting"
        :error="fieldErrors.description"
        :hint="descriptionHint"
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
