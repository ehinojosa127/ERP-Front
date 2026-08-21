<script lang="ts" src="./user-table.ts"></script>

<template>
  <VTable hoverable>
    <template #head>
      <tr class="text-xs font-medium uppercase tracking-wide text-muted">
        <th scope="col" class="px-4 py-2.5 text-left">Usuario</th>
        <th scope="col" class="px-4 py-2.5 text-left">Correo</th>
        <th scope="col" class="px-4 py-2.5 text-left">Rol</th>
        <th scope="col" class="px-4 py-2.5 text-left">Creado</th>
        <th scope="col" class="px-4 py-2.5 text-center">Acciones</th>
      </tr>
    </template>

    <tr v-for="user in users" :key="user.id">
      <td class="px-4 py-2.5 font-medium text-foreground">{{ user.username }}</td>
      <td class="px-4 py-2.5 text-muted">{{ user.email }}</td>
      <td class="px-4 py-2.5">
        <VBadge variant="info">
          {{ displayValue(user.roleName) }}
        </VBadge>
      </td>
      <td class="px-4 py-2.5 text-muted">{{ formatDateTime(user.createdAt) }}</td>
      <td class="px-4 py-2.5">
        <div class="flex items-center justify-center gap-1">
          <VTooltip text="Editar usuario">
            <VButton
              v-permission="updatePermission"
              variant="ghost"
              size="sm"
              aria-label="Editar usuario"
              @click="emit('edit', user)"
            >
              <VIcon name="edit" :size="18" />
            </VButton>
          </VTooltip>
          <VTooltip text="Eliminar usuario">
            <VButton
              v-permission="deletePermission"
              variant="ghost"
              size="sm"
              class="text-[var(--color-danger)]"
              aria-label="Eliminar usuario"
              @click="emit('delete', user)"
            >
              <VIcon name="trash" :size="18" />
            </VButton>
          </VTooltip>
          <span v-if="!hasRowActions" class="text-xs text-muted">
            Sin acciones
          </span>
        </div>
      </td>
    </tr>
  </VTable>
</template>
