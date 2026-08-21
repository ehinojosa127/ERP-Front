<script lang="ts" src="./VTooltip.ts"></script>

<template>
  <span
    ref="triggerRef"
    class="inline-flex"
    @mouseenter="show"
    @mouseleave="hide"
    @focusin="show"
    @focusout="hide"
  >
    <slot />
  </span>

  <Teleport to="body">
    <span
      v-if="visible"
      role="tooltip"
      class="pointer-events-none fixed whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs text-surface shadow-sm"
      :style="{
        top: `${top}px`,
        left: `${left}px`,
        zIndex: TOOLTIP_LAYER_Z,
        transform:
          placement === 'top' ? 'translate(-50%, -100%)' : 'translate(-50%, 0)',
      }"
    >
      {{ text }}
    </span>
  </Teleport>
</template>
