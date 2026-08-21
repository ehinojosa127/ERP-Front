<script lang="ts" src="./customer-form-modal.ts"></script>

<template>
  <VModal
    :model-value="modelValue"
    :title="title"
    @update:model-value="emit('update:modelValue', $event)"
  >
    <VForm :submitting="isSubmitting" @submit="handleSubmit">
      <VAlert v-if="formError" :message="formError" />

      <div class="grid gap-4 sm:grid-cols-2">
        <VInput
          id="customer-name"
          v-model="form.name"
          label="Nombre"
          name="name"
          placeholder="Juan"
          required
          :error="fieldErrors.name"
        />

        <VInput
          id="customer-lastname"
          v-model="form.lastname"
          label="Apellido"
          name="lastname"
          placeholder="Pérez"
          required
          :error="fieldErrors.lastname"
        />

        <VInput
          id="customer-dni"
          v-model="form.dni"
          label="DNI"
          name="dni"
          placeholder="12345678"
          required
          hint="8 dígitos"
          :error="fieldErrors.dni"
        />

        <VInput
          id="customer-ruc"
          v-model="form.ruc"
          label="RUC"
          name="ruc"
          placeholder="20123456789"
          hint="11 dígitos (opcional, requerido para factura)"
          :error="fieldErrors.ruc"
        />

        <VInput
          id="customer-legal-name"
          v-model="form.legalName"
          class="sm:col-span-2"
          label="Razón social"
          name="legal_name"
          placeholder="Nombre tributario"
          :error="fieldErrors.legalName"
        />

        <VInput
          id="customer-address"
          v-model="form.address"
          class="sm:col-span-2"
          label="Dirección fiscal"
          name="address"
          placeholder="Opcional"
          :error="fieldErrors.address"
        />

        <VInput
          id="customer-phone-number"
          v-model="form.phoneNumber"
          label="Teléfono"
          type="tel"
          name="phone_number"
          placeholder="987654321"
          required
          :error="fieldErrors.phoneNumber"
        />

        <VAutocomplete
          id="customer-city"
          v-model="form.city"
          label="Ciudad"
          name="city"
          placeholder="Lima"
          required
          :options="PERU_DEPARTMENTS"
          :error="fieldErrors.city"
        />

        <VInput
          id="customer-agency-destination"
          v-model="form.agencyDestination"
          label="Agencia destino"
          name="agency_destination"
          placeholder="Opcional"
          :error="fieldErrors.agencyDestination"
        />
      </div>
    </VForm>

    <template #footer>
      <div class="flex justify-end gap-2">
        <VButton variant="secondary" :disabled="isSubmitting" @click="close">
          Cancelar
        </VButton>
        <VButton
          :loading="isSubmitting"
          :disabled="isSubmitting"
          @click="handleSubmit"
        >
          {{ submitLabel }}
        </VButton>
      </div>
    </template>
  </VModal>
</template>
