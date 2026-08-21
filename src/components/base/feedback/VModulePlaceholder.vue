<script lang="ts" src="./VModulePlaceholder.ts"></script>

<template>
  <VCard padding="none">
    <VEmptyState :title="title" :description="description">
      <template #icon>
        <div
          class="grid size-14 place-items-center rounded-full bg-surface-muted text-muted"
        >
          <VIcon :name="icon" :size="26" />
        </div>
      </template>
      <template v-if="plannedEntities?.length" #action>
        <div class="flex flex-wrap justify-center gap-2">
          <span
            v-for="entity in plannedEntities"
            :key="entity"
            class="rounded-full border border-border-default px-2.5 py-1 text-xs text-muted"
          >
            {{ entity }}
          </span>
        </div>
      </template>
    </VEmptyState>
  </VCard>
</template>
