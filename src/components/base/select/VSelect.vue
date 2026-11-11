<script lang="ts" src="./VSelect.ts"></script>

<template>
  <div ref="root" class="flex flex-col gap-1.5">
    <label v-if="label" :for="inputId" class="text-sm font-normal text-foreground">
      {{ label }}
      <span v-if="required" class="text-[var(--color-danger)]">*</span>
    </label>
    <div class="relative">
      <select
        v-if="!searchable"
        :id="inputId"
        :name="name"
        :value="modelValue"
        :disabled="disabled"
        :required="required"
        :aria-invalid="hasError"
        class="h-10 w-full appearance-none rounded-lg border bg-surface py-2 pl-3 pr-10 text-sm font-normal text-foreground outline-none transition-colors focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50"
        :class="
          hasError
            ? 'border-[var(--color-danger)] focus:border-[var(--color-danger)] focus:ring-[var(--color-danger)]/20'
            : 'border-border-default focus:border-accent focus:ring-accent/20'
        "
        @change="onChange"
      >
        <option v-if="placeholder" value="">{{ placeholder }}</option>
        <option
          v-for="option in options"
          :key="String(option.value)"
          :value="option.value"
          :disabled="option.disabled"
        >
          {{ option.label }}
        </option>
      </select>
      <template v-else>
        <select
          :name="name" :value="modelValue" :required="required" :disabled="disabled"
          class="sr-only" tabindex="-1" aria-hidden="true" @invalid.prevent="open" @change="onChange"
        >
          <option value="">{{ placeholder ?? 'Seleccionar' }}</option>
          <option v-for="option in options" :key="String(option.value)" :value="option.value" :disabled="option.disabled">{{ option.label }}</option>
        </select>
        <button
          :id="inputId" ref="trigger" type="button" :disabled="disabled"
          aria-haspopup="listbox" :aria-expanded="isOpen" :aria-controls="isOpen ? listId : undefined"
          :aria-invalid="hasError"
          class="flex h-10 w-full items-center rounded-lg border bg-surface py-2 pl-3 pr-10 text-left text-sm text-foreground outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-50"
          :class="hasError ? 'border-[var(--color-danger)] focus:ring-[var(--color-danger)]/20' : 'border-border-default focus:border-accent focus:ring-accent/20'"
          @click="isOpen ? close() : open()" @keydown.down.prevent="open" @keydown.up.prevent="open"
        ><span class="truncate" :class="!selected ? 'text-muted' : ''">{{ selected?.label ?? placeholder ?? 'Seleccionar' }}</span></button>
        <Teleport to="body">
          <div v-if="isOpen" ref="panel" :style="panelStyle"
            class="flex flex-col overflow-hidden rounded-lg border border-border-default bg-surface text-foreground shadow-xl"
            @pointerdown.stop @keydown="onKeydown"
          >
            <div class="shrink-0 border-b border-border-default p-2">
              <input ref="searchInput" v-model="search" type="text" role="combobox"
                :aria-label="`Buscar ${label ?? placeholder ?? 'opciones'}`"
                aria-autocomplete="list" aria-expanded="true" :aria-controls="listId" :aria-activedescendant="activeId"
                autocomplete="off" placeholder="Buscar opciones…"
                class="h-10 w-full rounded-md border border-border-default bg-surface px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
              >
            </div>
            <ul :id="listId" role="listbox" :aria-label="label ?? placeholder ?? 'Opciones'" class="min-h-0 overflow-y-auto overscroll-contain p-1">
              <li v-for="(option, index) in choices" :id="`${listId}-${index}`" :key="String(option.value)"
                role="option" :aria-selected="String(option.value) === String(modelValue)" :aria-disabled="Boolean(option.disabled)"
                class="cursor-pointer rounded-md px-3 py-2 text-sm break-words"
                :class="[index === activeIndex ? 'bg-accent/10 text-accent' : 'hover:bg-surface-muted', option.disabled ? 'cursor-not-allowed opacity-50' : '']"
                @pointermove="!option.disabled && (activeIndex = index)" @mousedown.prevent @click="choose(option)"
              >{{ option.label }}<span v-if="String(option.value) === String(modelValue)" aria-hidden="true" class="ml-2">✓</span></li>
            </ul>
            <p v-if="!choices.length" role="status" class="p-4 text-sm text-muted">No se encontraron opciones.</p>
          </div>
        </Teleport>
      </template>
      <span
        class="pointer-events-none absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted"
        aria-hidden="true"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </span>
    </div>
    <p v-if="hasError" class="text-xs text-[var(--color-danger)]">{{ error }}</p>
    <p v-else-if="hint" class="text-xs text-muted">{{ hint }}</p>
  </div>
</template>
