<script lang="ts" src="./AppSidebar.ts"></script>

<template>
  <div
    v-if="isMobileSidebarOpen"
    class="fixed inset-0 z-30 bg-black/50 lg:hidden"
    @click="closeMobileSidebar"
  />

  <!--
    Mobile: ancho completo (w-64) + open/closed por translate.
    Desktop: expandido o replegado a iconos; altura fijada al viewport del shell.
  -->
  <aside
    class="fixed inset-y-0 left-0 z-40 flex h-dvh w-64 flex-col border-r border-border-default bg-surface transition-[width,transform] duration-200 lg:static lg:h-full lg:translate-x-0"
    :class="[
      isDesktopCollapsed ? 'lg:w-[4.5rem]' : 'lg:w-64',
      isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full',
    ]"
  >
    <div class="flex h-16 shrink-0 items-center gap-3 border-b border-border-default px-4">
      <img
        :src="brandLogo"
        :alt="appName"
        class="size-9 shrink-0 rounded-lg object-cover"
      />
      <span v-if="!isDesktopCollapsed" class="min-w-0 flex-1 truncate">
        <span class="block text-sm font-semibold text-foreground">{{ appName }}</span>
        <span class="block text-xs text-muted">{{ appTagline }}</span>
      </span>

      <button
        type="button"
        class="ml-auto rounded-lg p-1.5 text-muted transition-colors hover:bg-surface-muted hover:text-foreground lg:hidden"
        aria-label="Cerrar menú"
        @click="closeMobileSidebar"
      >
        <VIcon name="close" :size="18" />
      </button>
    </div>

    <nav class="min-h-0 flex-1 space-y-6 overflow-y-auto px-3 py-4">
      <div v-for="section in sections" :key="section.title" class="space-y-1">
        <p
          v-if="!isDesktopCollapsed"
          class="px-3 pb-1 text-[0.7rem] font-semibold uppercase tracking-wider text-muted"
        >
          {{ section.title }}
        </p>

        <RouterLink
          v-for="item in section.items"
          :key="item.routeName"
          :to="{ name: item.routeName }"
          class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors"
          :class="
            isActive(item)
              ? 'bg-accent/10 text-accent'
              : 'text-muted hover:bg-surface-muted hover:text-foreground'
          "
          :title="isDesktopCollapsed ? item.label : undefined"
          @click="closeMobileSidebar"
        >
          <VIcon :name="item.icon" />
          <template v-if="!isDesktopCollapsed">
            <span class="truncate">{{ item.label }}</span>
          </template>
        </RouterLink>
      </div>
    </nav>

    <div class="hidden shrink-0 border-t border-border-default p-3 lg:block">
      <button
        type="button"
        class="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
        :aria-label="collapseLabel"
        :title="collapseLabel"
        @click="toggleSidebar"
      >
        <VIcon :name="collapseIcon" :size="20" />
        <span v-if="!isSidebarCollapsed" class="truncate">{{ collapseLabel }}</span>
      </button>
    </div>
  </aside>
</template>
