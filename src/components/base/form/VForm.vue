<script lang="ts" src="./VForm.ts"></script>

<template>
  <form novalidate class="flex flex-col gap-4" @submit.prevent="handleSubmit">
    <slot />
  </form>
</template>
