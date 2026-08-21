<script lang="ts" src="./LoginView.ts"></script>

<template>
  <div class="grid min-h-screen lg:grid-cols-2">
    <div class="flex flex-col px-6 py-8 sm:px-12">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2.5">
          <img
            :src="BRANDING.logo"
            :alt="APP_NAME"
            class="size-9 rounded-lg object-cover"
          />
          <span class="text-sm font-semibold text-foreground">{{ APP_NAME }}</span>
        </div>
        <LoginThemeToggle />
      </div>

      <div class="flex flex-1 items-center justify-center py-10">
        <div class="w-full max-w-sm">
          <h1 class="text-2xl font-semibold text-foreground">Bienvenido</h1>
          <p class="mt-1.5 mb-8 text-sm text-muted">
            Ingresa tus credenciales para acceder a {{ APP_NAME }}.
          </p>

          <LoginForm />
        </div>
      </div>

      <p class="text-center text-xs text-muted">
        © {{ year }} {{ APP_NAME }}. Todos los derechos reservados.
      </p>
    </div>

    <div
      class="relative hidden overflow-hidden border-l border-border-default bg-surface-muted lg:block"
    >
      <img
        :src="BRANDING.loginHero"
        alt=""
        class="absolute inset-0 h-full w-full object-cover"
      />
      <div class="absolute inset-0 bg-gradient-to-t from-black/55 via-black/20 to-transparent" />
      <div class="absolute inset-x-0 bottom-0 p-12">
        <div class="max-w-md">
          <h2 class="text-2xl font-semibold text-white">
            {{ APP_NAME }}
          </h2>
          <p class="mt-3 text-sm leading-relaxed text-white/85">
            {{ APP_TAGLINE }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
