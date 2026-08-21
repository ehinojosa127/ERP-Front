<script lang="ts" src="./supplier-form-modal.ts"></script>

<template>
  <VModal
    :model-value="modelValue"
    :title="title"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <VForm :submitting="isSubmitting" @submit="handleSubmit">
      <VAlert v-if="formError" :message="formError" />

      <VSelect
        id="supplier-kind"
        v-model="kind"
        label="Tipo de proveedor"
        name="kind"
        :options="kindOptions"
        :disabled="isSubmitting"
      />

      <div class="grid gap-4 sm:grid-cols-2">
        <template v-if="isCompany">
          <VInput
            id="supplier-company-name"
            v-model="form.companyName"
            label="Razón social"
            name="company_name"
            placeholder="Transportes del Norte S.A.C."
            required
            :disabled="isSubmitting"
            :error="fieldErrors.companyName"
            class="sm:col-span-2"
          />

          <VInput
            id="supplier-ruc"
            v-model="form.ruc"
            label="RUC"
            name="ruc"
            placeholder="20123456789"
            required
            :disabled="isSubmitting"
            :error="fieldErrors.ruc"
            hint="11 dígitos"
          />

          <VInput
            id="supplier-contact-name"
            v-model="form.name"
            label="Nombre de contacto"
            name="name"
            placeholder="María"
            :disabled="isSubmitting"
            :error="fieldErrors.name"
            hint="Opcional"
          />

          <VInput
            id="supplier-contact-lastname"
            v-model="form.lastname"
            label="Apellidos de contacto"
            name="lastname"
            placeholder="Quispe Flores"
            :disabled="isSubmitting"
            :error="fieldErrors.lastname"
            hint="Opcional"
          />
        </template>

        <template v-else>
          <VInput
            id="supplier-name"
            v-model="form.name"
            label="Nombre"
            name="name"
            placeholder="María"
            required
            :disabled="isSubmitting"
            :error="fieldErrors.name"
          />

          <VInput
            id="supplier-lastname"
            v-model="form.lastname"
            label="Apellidos"
            name="lastname"
            placeholder="Quispe Flores"
            required
            :disabled="isSubmitting"
            :error="fieldErrors.lastname"
          />

          <VInput
            id="supplier-dni"
            v-model="form.dni"
            label="DNI"
            name="dni"
            placeholder="12345678"
            required
            :disabled="isSubmitting"
            :error="fieldErrors.dni"
            hint="8 dígitos"
          />
        </template>

        <VInput
          id="supplier-phone-number"
          v-model="form.phoneNumber"
          label="Teléfono"
          type="tel"
          name="phone_number"
          placeholder="987654321"
          required
          :disabled="isSubmitting"
          :error="fieldErrors.phoneNumber"
        />

        <VAutocomplete
          id="supplier-city"
          v-model="form.city"
          label="Ciudad"
          name="city"
          placeholder="Lima"
          required
          :options="PERU_DEPARTMENTS"
          :disabled="isSubmitting"
          :error="fieldErrors.city"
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
