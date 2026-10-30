import {
  computed,
  defineComponent,
  ref,
  watch,
  type PropType,
} from 'vue'

import VButton from '@/components/base/button/VButton.vue'
import VCheckbox from '@/components/base/checkbox/VCheckbox.vue'
import VAlert from '@/components/base/feedback/VAlert.vue'
import VDataState from '@/components/base/feedback/VDataState.vue'
import VModal from '@/components/base/modal/VModal.vue'

import { roles } from '@/composables/roles/roles.composable'
import type { Role } from '@/core/roles/entities/view/role.view'
import { normalizeError } from '@/utils/error-normalizer.util'

const GROUP_SEPARATOR = '.'
const UNGROUPED_KEY = 'general'

const GROUP_LABELS: Record<string, string> = {
  general: 'General',
  users: 'Usuarios',
  roles: 'Roles',
  permissions: 'Permisos',
  audit: 'Auditoría',
  customers: 'Clientes',
  suppliers: 'Proveedores',
  orders: 'Pedidos',
  billing: 'Documentos de venta',
  products: 'Productos',
  categories: 'Categorías',
  attributes: 'Atributos',
  purchases: 'Compras',
  movements: 'Movimientos',
  inventory: 'Inventario',
  dashboard: 'Panel',
  account: 'Cuenta',
  payments: 'Pagos',
  shipments: 'Envíos',
  settings: 'Ajustes',
}

const ACTION_LABELS: Record<string, string> = {
  create: 'Crear',
  store: 'Crear',
  read: 'Ver',
  view: 'Ver',
  show: 'Ver detalle',
  list: 'Listar',
  index: 'Listar',
  update: 'Editar',
  edit: 'Editar',
  delete: 'Eliminar',
  destroy: 'Eliminar',
  assign: 'Asignar',
  manage: 'Administrar',
  export: 'Exportar',
  import: 'Importar',
  payments: 'Registrar pagos',
  ship: 'Enviar',
  'shipment.update': 'Actualizar envío',
  close: 'Cerrar',
  issue: 'Emitir comprobante',
  retry: 'Reintentar envío',
  cancel: 'Dar de baja',
  consult: 'Consultar SUNAT',
  detail: 'Ver detalle',
  download_pdf: 'Descargar PDF',
  download_xml: 'Descargar XML',
  download_cdr: 'Descargar CDR',
  manage_templates: 'Elegir plantilla PDF',
  documents: 'Documentos de compra',
}

export interface RolePermissionsModalProps {
  modelValue: boolean
  role: Role | null
}

export interface PermissionItemView {
  id: number
  name: string
  label: string
}

export interface PermissionGroupView {
  key: string
  label: string
  permissions: PermissionItemView[]
}

function humanize(value: string): string {
  const words = value.replace(/[._-]+/g, ' ').trim()
  if (!words) {
    return value
  }

  return words.charAt(0).toUpperCase() + words.slice(1)
}

function splitPermissionName(name: string): { group: string; action: string } {
  const separatorIndex = name.indexOf(GROUP_SEPARATOR)

  if (separatorIndex < 0) {
    return { group: UNGROUPED_KEY, action: name }
  }

  return {
    group: name.slice(0, separatorIndex),
    action: name.slice(separatorIndex + 1),
  }
}

function actionLabel(action: string): string {
  if (ACTION_LABELS[action]) {
    return ACTION_LABELS[action]
  }

  // p. ej. shipment.update → Actualizar envío / partes en español
  const parts = action.split(GROUP_SEPARATOR)
  if (parts.length > 1) {
    const joined = ACTION_LABELS[action]
    if (joined) {
      return joined
    }

    return parts.map((part) => ACTION_LABELS[part] ?? humanize(part)).join(' · ')
  }

  return humanize(action)
}

export default defineComponent({
  name: 'RolePermissionsModal',

  components: {
    VButton,
    VCheckbox,
    VAlert,
    VDataState,
    VModal,
  },

  props: {
    modelValue: {
      type: Boolean,
      required: true,
    },
    role: {
      type: Object as PropType<Role | null>,
      required: true,
    },
  },

  emits: ['update:modelValue', 'saved'],

  setup(props, { emit }) {
    const {
      permissionCatalog: permissions,
      permissionsStatus,
      fetchPermissions,
      assignPermissions,
    } = roles()

    const selectedIds = ref<number[]>([])
    const formError = ref('')
    const isSubmitting = ref(false)

    const title = computed(() =>
      props.role ? `Permisos de ${props.role.name}` : 'Permisos del rol',
    )
    const totalPermissions = computed(() => permissions.value.length)
    const selectedCount = computed(() => selectedIds.value.length)
    const selectionSummary = computed(
      () =>
        `${selectedCount.value} de ${totalPermissions.value} permisos seleccionados`,
    )

    const groups = computed<PermissionGroupView[]>(() => {
      const buckets = new Map<string, PermissionGroupView>()

      for (const permission of permissions.value) {
        const groupKey = permission.group || splitPermissionName(permission.name).group
        const groupLabel =
          // OCULTO_FACTURACION_ELECTRONICA: conservar el nombre del módulo aunque la API envíe Facturación.
          (groupKey === 'billing' ? GROUP_LABELS.billing : permission.groupLabel) ||
          GROUP_LABELS[groupKey] ||
          humanize(groupKey)
        const itemLabel =
          permission.label ||
          actionLabel(splitPermissionName(permission.name).action)

        const existing = buckets.get(groupKey)
        const items = existing?.permissions ?? []

        items.push({
          id: permission.id,
          name: permission.name,
          label: itemLabel,
        })

        buckets.set(groupKey, {
          key: groupKey,
          label: groupLabel,
          permissions: items,
        })
      }

      return [...buckets.values()]
        .map((group) => ({
          ...group,
          permissions: group.permissions.sort((a, b) =>
            a.label.localeCompare(b.label, 'es'),
          ),
        }))
        .sort((a, b) => a.label.localeCompare(b.label, 'es'))
    })

    function isSelected(permissionId: number): boolean {
      return selectedIds.value.includes(permissionId)
    }

    function togglePermission(permissionId: number, isChecked: boolean): void {
      if (isChecked) {
        if (!isSelected(permissionId)) {
          selectedIds.value = [...selectedIds.value, permissionId]
        }

        return
      }

      selectedIds.value = selectedIds.value.filter((id) => id !== permissionId)
    }

    function onPermissionChecked(
      permissionId: number,
      isChecked: unknown,
    ): void {
      togglePermission(permissionId, Boolean(isChecked))
    }

    function groupSelectedCount(group: PermissionGroupView): number {
      return group.permissions.filter((permission) => isSelected(permission.id))
        .length
    }

    function selectGroup(group: PermissionGroupView): void {
      const groupIds = group.permissions.map((permission) => permission.id)
      const pending = groupIds.filter((id) => !isSelected(id))

      selectedIds.value = [...selectedIds.value, ...pending]
    }

    function clearGroup(group: PermissionGroupView): void {
      const groupIds = new Set(
        group.permissions.map((permission) => permission.id),
      )

      selectedIds.value = selectedIds.value.filter((id) => !groupIds.has(id))
    }

    watch(
      () => props.modelValue,
      (isOpen) => {
        if (!isOpen) {
          return
        }

        selectedIds.value = [...(props.role?.permissionIds ?? [])]
        formError.value = ''

        if (permissions.value.length === 0) {
          void fetchPermissions()
        }
      },
      { immediate: true },
    )

    async function handleSubmit(): Promise<void> {
      if (!props.role || isSubmitting.value) {
        return
      }

      isSubmitting.value = true
      formError.value = ''

      try {
        await assignPermissions({
          roleId: props.role.id,
          permissionIds: [...selectedIds.value],
        })

        emit('saved')
      } catch (caught) {
        const error = normalizeError(caught)

        formError.value = error.fieldError('permission_ids') ?? error.message
      } finally {
        isSubmitting.value = false
      }
    }

    function retry(): void {
      void fetchPermissions()
    }

    function close(): void {
      if (isSubmitting.value) {
        return
      }

      emit('update:modelValue', false)
    }

    return {
      permissionsStatus,
      groups,
      formError,
      isSubmitting,
      title,
      selectionSummary,
      isSelected,
      togglePermission,
      onPermissionChecked,
      groupSelectedCount,
      selectGroup,
      clearGroup,
      handleSubmit,
      retry,
      close,
    }
  },
})
