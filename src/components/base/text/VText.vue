<script lang="ts" src="./VText.ts"></script>

<template>
  <component :is="as" :class="textClasses">
    <slot />
  </component>
</template>
