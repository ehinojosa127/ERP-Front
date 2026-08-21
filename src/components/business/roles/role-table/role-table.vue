<script lang="ts" src="./role-table.ts"></script>

<template>
  <VTable hoverable>
    <template #head>
      <tr class="text-xs font-medium uppercase tracking-wide text-muted">
        <th scope="col" class="px-4 py-2.5 text-left">Rol</th>
        <th scope="col" class="px-4 py-2.5 text-left">Descripción</th>
        <th scope="col" class="px-4 py-2.5 text-left">Permisos</th>
        <th scope="col" class="px-4 py-2.5 text-left">Creado</th>
        <th scope="col" class="px-4 py-2.5 text-center">Acciones</th>
      </tr>
    </template>

    <tr v-for="role in roles" :key="role.id">
      <td class="px-4 py-2.5 font-medium text-foreground">{{ role.name }}</td>
      <td class="max-w-md px-4 py-2.5 text-muted">
        <span class="line-clamp-2">{{ displayValue(role.description) }}</span>
      </td>
      <td class="px-4 py-2.5">
        <VBadge variant="info">{{ permissionsLabel(role) }}</VBadge>
      </td>
      <td class="px-4 py-2.5 text-muted">{{ formatDateTime(role.createdAt) }}</td>
      <td class="px-4 py-2.5">
        <div class="flex items-center justify-center gap-1">
          <VTooltip text="Editar rol">
            <VButton
              v-permission="updatePermission"
              variant="ghost"
              size="sm"
              aria-label="Editar rol"
              @click="emit('edit', role)"
            >
              <VIcon name="edit" :size="18" />
            </VButton>
          </VTooltip>
          <VTooltip text="Gestionar permisos">
            <VButton
              v-permission="updatePermission"
              variant="ghost"
              size="sm"
              aria-label="Gestionar permisos"
              @click="emit('manage-permissions', role)"
            >
              <VIcon name="key" :size="18" />
            </VButton>
          </VTooltip>
          <VTooltip text="Eliminar rol">
            <VButton
              v-permission="deletePermission"
              variant="ghost"
              size="sm"
              class="text-[var(--color-danger)]"
              aria-label="Eliminar rol"
              @click="emit('delete', role)"
            >
              <VIcon name="trash" :size="18" />
            </VButton>
          </VTooltip>
        </div>
      </td>
    </tr>
  </VTable>
</template>
