<script lang="ts" src="./login-form.ts"></script>

<template>
  <VForm :submitting="isSubmitting" @submit="handleSubmit">
    <VAlert v-if="formError" :message="formError" />

    <VInput
      id="login-email"
      v-model="form.email"
      label="Correo electrónico"
      type="email"
      name="email"
      autocomplete="email"
      placeholder="usuario@empresa.com"
      required
      :error="fieldErrors.email"
    />

    <VInput
      id="login-password"
      v-model="form.password"
      label="Contraseña"
      type="password"
      name="password"
      autocomplete="current-password"
      placeholder="••••••••"
      required
      :error="fieldErrors.password"
    />

    <VButton
      type="submit"
      size="lg"
      class="mt-2 w-full"
      :loading="isSubmitting"
      :disabled="!canSubmit"
    >
      {{ isSubmitting ? 'Verificando…' : 'Iniciar sesión' }}
    </VButton>
  </VForm>
</template>
