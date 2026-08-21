<script lang="ts" src="./AppTopBanner.ts"></script>

<template>
  <header
    class="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-border-default bg-surface px-4 sm:px-6"
  >
    <!-- Solo móvil: sin el sidebar a la vista no hay otro control para abrirlo. -->
    <button
      type="button"
      class="rounded-lg p-2 text-muted hover:bg-surface-muted hover:text-foreground lg:hidden"
      aria-label="Abrir menú"
      @click="openMobileSidebar"
    >
      <VIcon name="menu" />
    </button>

    <button
      type="button"
      class="inline-flex items-center justify-center rounded-lg p-1.5 text-muted transition-colors hover:bg-surface-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
      :disabled="!canGoBack"
      :title="canGoBack ? 'Volver' : 'Sin historial de navegación'"
      aria-label="Volver"
      @click="goBack"
    >
      <VIcon name="back" :size="22" />
    </button>

    <h1 class="ml-1 truncate text-base font-semibold text-foreground">
      {{ pageTitle }}
    </h1>

    <div class="ml-auto flex items-center gap-1.5">
      <button
        type="button"
        class="rounded-lg p-2 text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
        :aria-label="isDark ? 'Activar modo claro' : 'Activar modo oscuro'"
        @click="toggleTheme"
      >
        <VIcon :name="isDark ? 'sun' : 'moon'" />
      </button>

      <div class="relative">
        <button
          type="button"
          class="flex items-center gap-2 rounded-lg py-1 pl-1 pr-2 transition-colors hover:bg-surface-muted"
          aria-haspopup="menu"
          :aria-expanded="isProfileMenuOpen"
          @click="toggleProfileMenu"
        >
          <span
            class="grid size-8 place-items-center overflow-hidden rounded-full bg-accent text-xs font-semibold text-white"
          >
            <img
              v-if="avatarUrl"
              :src="avatarUrl"
              alt=""
              class="size-full object-cover"
            >
            <template v-else>{{ userInitials }}</template>
          </span>
          <span class="hidden text-left sm:block">
            <span class="block text-sm font-medium leading-tight text-foreground">
              {{ user?.username }}
            </span>
            <span class="block text-xs leading-tight text-muted">
              {{ user?.roleName ?? 'Sin rol' }}
            </span>
          </span>
        </button>

        <template v-if="isProfileMenuOpen">
          <div class="fixed inset-0 z-10" @click="closeProfileMenu" />
          <div
            role="menu"
            class="absolute right-0 z-20 mt-2 w-60 overflow-hidden rounded-xl border border-border-default bg-surface shadow-lg"
          >
            <div class="border-b border-border-default px-4 py-3">
              <p class="truncate text-sm font-medium text-foreground">
                {{ user?.username }}
              </p>
              <p class="truncate text-xs text-muted">{{ user?.email }}</p>
            </div>

            <RouterLink
              :to="{ name: settingsRouteName }"
              class="flex items-center gap-2.5 px-4 py-2.5 text-sm text-foreground hover:bg-surface-muted"
              @click="closeProfileMenu"
            >
              <VIcon name="settings" :size="16" />
              Ajustes
            </RouterLink>

            <button
              type="button"
              class="flex w-full items-center gap-2.5 border-t border-border-default px-4 py-2.5 text-sm text-[var(--color-danger)] hover:bg-surface-muted disabled:opacity-60"
              :disabled="isLoggingOut"
              @click="handleLogout"
            >
              <VIcon name="logout" :size="16" />
              Cerrar sesión
            </button>
          </div>
        </template>
      </div>
    </div>
  </header>
</template>
