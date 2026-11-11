<script lang="ts" src="./user-form-modal.ts"></script>

<template>
  <VModal :model-value="modelValue" :title="title" @update:model-value="close">
    <VForm :submitting="isSubmitting" @submit="handleSubmit">
      <VAlert v-if="formError" :message="formError" />

      <div class="grid gap-4 sm:grid-cols-2">
        <VInput
          id="user-username"
          v-model="form.username"
          label="Usuario"
          name="username"
          autocomplete="off"
          placeholder="jperez"
          required
          :disabled="isSubmitting"
          :error="fieldErrors.username"
        />

        <VInput
          id="user-email"
          v-model="form.email"
          label="Correo electrónico"
          type="email"
          name="email"
          autocomplete="off"
          placeholder="usuario@empresa.com"
          required
          :disabled="isSubmitting"
          :error="fieldErrors.email"
        />
      </div>

      <VSelect
        searchable
        id="user-role"
        v-model="form.roleId"
        label="Rol"
        name="role_id"
        placeholder="Selecciona un rol"
        :options="roleOptions"
        required
        :disabled="isSubmitting"
        :error="fieldErrors.roleId"
      />

      <div class="grid gap-4 sm:grid-cols-2">
        <VInput
          id="user-password"
          v-model="form.password"
          label="Contraseña"
          type="password"
          name="password"
          autocomplete="new-password"
          placeholder="••••••••"
          :required="!isEditMode"
          :disabled="isSubmitting"
          :error="fieldErrors.password"
          :hint="passwordHint"
        />

        <VInput
          id="user-password-confirmation"
          v-model="form.passwordConfirmation"
          label="Confirmar contraseña"
          type="password"
          name="password_confirmation"
          autocomplete="new-password"
          placeholder="••••••••"
          :required="!isEditMode"
          :disabled="isSubmitting"
          :error="fieldErrors.passwordConfirmation"
        />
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
</template>
