import {
  computed,
  defineComponent,
  onMounted,
  ref,
} from 'vue'

import VAlert from '@/components/base/feedback/VAlert.vue'
import VButton from '@/components/base/button/VButton.vue'
import VCard from '@/components/base/card/VCard.vue'
import VSelect from '@/components/base/select/VSelect.vue'

import { BillingService } from '@/core/billing/services/billing.service'
import type { BillingPdfTemplateOption } from '@/core/billing/entities/view/pdf-template.view'
import { normalizeError } from '@/utils/error-normalizer.util'

export default defineComponent({
  name: 'BillingTemplateSettings',

  components: {
    VAlert,
    VButton,
    VCard,
    VSelect,
  },

  setup() {
    const service = BillingService.getInstance()
    const templates = ref<BillingPdfTemplateOption[]>([])
    const selectedCode = ref('')
    const isLoading = ref(false)
    const isSaving = ref(false)
    const error = ref('')
    const success = ref('')

    const templateOptions = computed(() =>
      templates.value.map((item) => ({
        value: item.code,
        label: item.name,
      })),
    )

    function syncSelection(items: BillingPdfTemplateOption[]): void {
      templates.value = items
      selectedCode.value = items.find((item) => item.selected)?.code ?? items[0]?.code ?? ''
    }

    async function loadTemplates(): Promise<void> {
      isLoading.value = true
      error.value = ''

      try {
        syncSelection(await service.listPdfTemplates())
      } catch (caught) {
        error.value = normalizeError(caught).message
      } finally {
        isLoading.value = false
      }
    }

    async function saveTemplate(): Promise<void> {
      if (!selectedCode.value || isSaving.value) {
        return
      }

      isSaving.value = true
      error.value = ''
      success.value = ''

      try {
        syncSelection(await service.updatePdfTemplate(selectedCode.value))
        success.value = 'Plantilla guardada. Los próximos PDF usarán este diseño.'
      } catch (caught) {
        error.value = normalizeError(caught).message
      } finally {
        isSaving.value = false
      }
    }

    onMounted(() => {
      void loadTemplates()
    })

    return {
      selectedCode,
      templateOptions,
      isLoading,
      isSaving,
      error,
      success,
      saveTemplate,
    }
  },
})
