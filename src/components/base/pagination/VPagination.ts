import { computed, defineComponent } from 'vue'

import VButton from '@/components/base/button/VButton.vue'

export default defineComponent({
  name: 'VPagination',

  components: {
    VButton,
  },

  props: {
    currentPage: { type: Number, required: true },
    totalPages: { type: Number, required: true },
    totalItems: { type: Number },
    disabled: { type: Boolean, default: false },
  },

  emits: ['update:currentPage'],

  setup(props, { emit }) {
    const canGoPrevious = computed(() => props.currentPage > 1)
    const canGoNext = computed(() => props.currentPage < props.totalPages)

    function goToPage(page: number): void {
      if (page < 1 || page > props.totalPages || props.disabled) {
        return
      }

      emit('update:currentPage', page)
    }

    return {
      canGoPrevious,
      canGoNext,
      goToPage,
    }
  },
})
