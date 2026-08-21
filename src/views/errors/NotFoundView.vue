<script lang="ts" src="./NotFoundView.ts"></script>

<template>
  <div class="grid min-h-screen place-items-center px-6">
    <div class="text-center">
      <p class="text-sm font-semibold text-accent">Error 404</p>
      <h1 class="mt-2 text-2xl font-semibold text-foreground">
        Página no encontrada
      </h1>
      <p class="mx-auto mt-2 max-w-sm text-sm text-muted">
        La ruta a la que intentas acceder no existe o fue movida.
      </p>
      <RouterLink :to="{ name: ROUTES.DASHBOARD.NAME }" class="mt-6 inline-block">
        <VButton>Volver al dashboard</VButton>
      </RouterLink>
    </div>
  </div>
</template>
