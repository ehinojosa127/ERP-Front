import { computed, defineComponent, type PropType } from 'vue'

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl'

/** `confirm` se apila por encima de modales de gestión ya abiertos. */
export type ModalLayer = 'default' | 'confirm'

const SIZE_CLASS: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
}

const LAYER_CLASS: Record<ModalLayer, string> = {
  default: 'z-50',
  confirm: 'z-[70]',
}

export default defineComponent({
  name: 'VModal',

  props: {
    modelValue: { type: Boolean, required: true },
    title: { type: String },
    closable: { type: Boolean, default: true },
    size: { type: String as PropType<ModalSize>, default: 'md' },
    layer: { type: String as PropType<ModalLayer>, default: 'default' },
  },

  emits: ['update:modelValue', 'close'],

  setup(props, { emit }) {
    const sizeClass = computed(() => SIZE_CLASS[props.size ?? 'md'])
    const layerClass = computed(
      () => LAYER_CLASS[props.layer ?? 'default'],
    )

    function closeModal(): void {
      emit('update:modelValue', false)
      emit('close')
    }

    return {
      sizeClass,
      layerClass,
      closeModal,
    }
  },
})
