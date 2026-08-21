<script lang="ts" src="./VTable.ts"></script>

<template>
  <div class="w-full overflow-x-auto overflow-y-visible rounded-xl border border-border-default">
    <table
      class="divide-y divide-border-default text-sm"
      :class="contentSized ? 'w-max min-w-full' : 'min-w-full'"
    >
      <thead class="bg-surface-muted">
        <slot name="head" />
      </thead>
      <tbody
        class="divide-y divide-border-default bg-surface"
        :class="{
          '[&>tr:nth-child(even)]:bg-surface-muted/50': striped,
          '[&>tr:hover]:bg-surface-muted/70': hoverable,
        }"
      >
        <slot />
      </tbody>
    </table>
  </div>
</template>
