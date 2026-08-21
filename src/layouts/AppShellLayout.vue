<script lang="ts" src="./AppShellLayout.ts"></script>

<template>
  <div class="flex h-dvh overflow-hidden bg-surface-muted">
    <AppSidebar />

    <div class="flex min-h-0 min-w-0 flex-1 flex-col">
      <AppTopBanner />

      <main class="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-4 py-6 sm:px-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>
