import type { Directive, DirectiveBinding } from 'vue'
import { useAuthStore } from '@/stores/auth/auth.store'
import {
  hasPermissions,
  type PermissionRequirement,
} from '@/utils/permission.util'

/**
 * `v-permission="{ permissions: [...], mode: 'or' | 'and' }"`
 *
 * Saca del DOM el elemento cuando el usuario no cumple los permisos, dejando
 * un comentario como ancla para poder devolverlo si los permisos cambian.
 * La decisión la toman los utils compartidos: aquí no hay lógica de bits.
 */
export type PermissionDirectiveValue = PermissionRequirement

const PLACEHOLDER_LABEL = 'v-permission'

/** Ancla que ocupa el lugar del elemento mientras está oculto. */
const placeholders = new WeakMap<Element, Comment>()

function isPermissionRequirement(value: unknown): value is PermissionRequirement {
  return (
    typeof value === 'object' &&
    value !== null &&
    Array.isArray((value as PermissionRequirement).permissions)
  )
}

function toggle(el: Element, isAllowed: boolean): void {
  const placeholder = placeholders.get(el)

  if (isAllowed) {
    if (placeholder?.parentNode) {
      placeholder.parentNode.replaceChild(el, placeholder)
      placeholders.delete(el)
    }

    return
  }

  if (placeholder) {
    return
  }

  const anchor = document.createComment(PLACEHOLDER_LABEL)

  el.parentNode?.replaceChild(anchor, el)
  placeholders.set(el, anchor)
}

function apply(
  el: HTMLElement,
  binding: DirectiveBinding<PermissionDirectiveValue>,
): void {
  if (!isPermissionRequirement(binding.value)) {
    // Ante un valor mal formado se oculta el contenido en lugar de mostrarlo.
    console.error('v-permission espera un objeto { permissions, mode }.')
    toggle(el, false)

    return
  }

  toggle(el, hasPermissions(useAuthStore().permissionsMask, binding.value))
}

export const permissionDirective: Directive<HTMLElement, PermissionDirectiveValue> = {
  mounted: apply,
  updated: apply,
  unmounted(el) {
    placeholders.delete(el)
  },
}
