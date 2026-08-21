<script lang="ts" src="./VCard.ts"></script>

<template>
  <article class="rounded-xl border border-border-default bg-surface shadow-sm">
    <header
      v-if="title || subtitle || $slots.header"
      class="border-b border-border-default px-6 py-4"
    >
      <slot name="header">
        <h3 v-if="title" class="text-lg font-semibold text-foreground">
          {{ title }}
        </h3>
        <p v-if="subtitle" class="mt-1 text-sm text-muted">
          {{ subtitle }}
        </p>
      </slot>
    </header>
    <div :class="paddingClasses[padding]">
      <slot />
    </div>
    <footer
      v-if="$slots.footer"
      class="border-t border-border-default px-6 py-4"
    >
      <slot name="footer" />
    </footer>
  </article>
</template>
