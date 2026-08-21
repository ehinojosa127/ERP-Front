<script lang="ts" src="./attribute-table.ts"></script>

<template>
  <VTable striped hoverable>
    <template #head>
      <tr class="text-xs font-medium uppercase tracking-wide text-muted">
        <th scope="col" class="px-4 py-2.5 text-left">Nombre</th>
        <th scope="col" class="px-4 py-2.5 text-left">Creado</th>
        <th scope="col" class="px-4 py-2.5 text-center">Acciones</th>
      </tr>
    </template>

    <tr v-for="item in attributes" :key="item.id">
      <td class="px-4 py-2.5 font-medium text-foreground">{{ item.name }}</td>
      <td class="px-4 py-2.5 text-muted">{{ formatDateTime(item.createdAt) }}</td>
      <td class="px-4 py-2.5">
        <div class="flex items-center justify-center gap-1">
          <VTooltip text="Editar">
            <VButton
              v-permission="updatePermission"
              variant="ghost"
              size="sm"
              aria-label="Editar"
              @click="emit('edit', item)"
            >
              <VIcon name="edit" :size="18" />
            </VButton>
          </VTooltip>
          <VTooltip text="Eliminar">
            <VButton
              v-permission="deletePermission"
              variant="ghost"
              size="sm"
              class="text-[var(--color-danger)]"
              aria-label="Eliminar"
              @click="emit('delete', item)"
            >
              <VIcon name="trash" :size="18" />
            </VButton>
          </VTooltip>
        </div>
      </td>
    </tr>
  </VTable>
</template>
