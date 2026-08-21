<script lang="ts" src="./SettingsView.ts"></script>

<template>
  <VPageLayout
    title="Ajustes"
    description="Preferencias de la aplicación y configuración de tu cuenta."
  >
    <VCard
      title="Apariencia"
      subtitle="La preferencia se guarda en este navegador."
    >
      <div class="flex items-center justify-between gap-4">
        <div>
          <p class="text-sm text-foreground">Modo oscuro</p>
          <p class="text-sm text-muted">
            Cambia entre el tema claro y el tema oscuro.
          </p>
        </div>
        <VSwitch
          :model-value="isDark"
          @update:model-value="handleThemeChange"
        />
      </div>
    </VCard>

    <BillingTemplateSettings v-permission="billingTemplatesPermission" />

    <VCard title="Perfil" subtitle="Información de tu cuenta (el correo no se puede modificar).">
      <div class="flex flex-col gap-6 sm:flex-row sm:items-start">
        <div class="flex flex-col items-center gap-3">
          <div
            class="size-24 overflow-hidden rounded-full border border-border-default bg-surface-muted"
          >
            <img
              v-if="avatarUrl"
              :src="avatarUrl"
              alt="Foto de perfil"
              class="size-full object-cover"
            >
            <div
              v-else
              class="grid size-full place-items-center text-2xl font-semibold text-muted"
            >
              {{ user?.username?.charAt(0)?.toUpperCase() ?? '?' }}
            </div>
          </div>
          <input
            id="settings-avatar-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            class="hidden"
            @change="onFileSelected"
          >
          <div
            v-permission="accountUpdatePermission"
            class="flex flex-wrap justify-center gap-2"
          >
            <VButton
              size="sm"
              variant="secondary"
              :loading="isUploadingAvatar"
              @click="openFilePicker"
            >
              Cambiar foto
            </VButton>
            <VButton
              v-if="avatarUrl"
              size="sm"
              variant="ghost"
              :disabled="isUploadingAvatar"
              @click="removeAvatar"
            >
              Quitar
            </VButton>
          </div>
          <VAlert v-if="avatarError" :message="avatarError" />
          <p v-if="avatarSuccess" class="text-xs text-emerald-600">
            {{ avatarSuccess }}
          </p>
        </div>

        <dl class="grid flex-1 gap-4 sm:grid-cols-2">
          <div>
            <dt class="text-xs uppercase tracking-wide text-muted">Usuario</dt>
            <dd class="mt-1 text-sm text-foreground">{{ user?.username }}</dd>
          </div>
          <div>
            <dt class="text-xs uppercase tracking-wide text-muted">Correo</dt>
            <dd class="mt-1 text-sm text-foreground">{{ user?.email }}</dd>
          </div>
          <div>
            <dt class="text-xs uppercase tracking-wide text-muted">Rol</dt>
            <dd class="mt-1 text-sm text-foreground">
              {{ user?.roleName ?? 'Sin rol asignado' }}
            </dd>
          </div>
          <div>
            <dt class="text-xs uppercase tracking-wide text-muted">
              Permisos activos
            </dt>
            <dd class="mt-1 text-sm text-foreground">
              {{ permissionIds.length }}
            </dd>
          </div>
        </dl>
      </div>
    </VCard>

    <VCard
      v-permission="accountUpdatePermission"
      title="Cambiar contraseña"
    >
      <VAlert v-if="passwordError" :message="passwordError" />
      <p v-if="passwordSuccess" class="mb-3 text-sm text-emerald-600">
        {{ passwordSuccess }}
      </p>

      <div class="grid max-w-xl gap-4">
        <VInput
          id="settings-current-password"
          v-model="passwordForm.currentPassword"
          label="Contraseña actual"
          type="password"
          name="current_password"
          autocomplete="current-password"
          required
          :disabled="isChangingPassword"
          :error="passwordErrors.currentPassword"
        />
        <VInput
          id="settings-new-password"
          v-model="passwordForm.password"
          label="Nueva contraseña"
          type="password"
          name="password"
          autocomplete="new-password"
          required
          :disabled="isChangingPassword"
          :error="passwordErrors.password"
          hint="Mínimo 8 caracteres."
        />
        <VInput
          id="settings-password-confirmation"
          v-model="passwordForm.passwordConfirmation"
          label="Confirmar nueva contraseña"
          type="password"
          name="password_confirmation"
          autocomplete="new-password"
          required
          :disabled="isChangingPassword"
          :error="passwordErrors.passwordConfirmation"
        />
        <div>
          <VButton
            :loading="isChangingPassword"
            :disabled="isChangingPassword"
            @click="submitPassword"
          >
            Actualizar contraseña
          </VButton>
        </div>
      </div>
    </VCard>

    <VImageCropper
      v-model="isCropperOpen"
      :source-file="cropSource"
      @confirm="onCropConfirmed"
    />
  </VPageLayout>
</template>
