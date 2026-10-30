import { defineComponent, ref, watch, type PropType } from 'vue'

import VButton from '@/components/base/button/VButton.vue'
import VModal from '@/components/base/modal/VModal.vue'

import { isNativeApp } from '@/core/shared/native/bootstrap-native'
import {
  downloadAuthenticatedFile,
  downloadLocalBlob,
} from '@/utils/download.util'
import { normalizeError } from '@/utils/error-normalizer.util'
import {
  canInlinePreviewInApp,
  canPreviewFile,
  fetchAuthenticatedBlob,
  getPreviewKind,
  type PreviewKind,
} from '@/utils/preview.util'

export interface FilePreviewModalProps {
  modelValue: boolean
  url?: string
  file?: File | null
  filename: string
}

export interface FilePreviewModalEmits {
  'update:modelValue': [value: boolean]
}

export default defineComponent({
  name: 'FilePreviewModal',

  components: {
    VButton,
    VModal,
  },

  props: {
    modelValue: { type: Boolean, required: true },
    url: { type: String },
    file: { type: Object as PropType<File | null> },
    filename: { type: String, required: true },
  },

  emits: ['update:modelValue'],

  setup(props, { emit }) {
    const isLoading = ref(false)
    const error = ref('')
    const infoMessage = ref('')
    const objectUrl = ref<string | null>(null)
    const previewKind = ref<PreviewKind | null>(null)
    const resolvedFilename = ref('')
    const cachedBlob = ref<Blob | null>(null)

    async function loadPreview(): Promise<void> {
      revokeObjectUrl()
      error.value = ''
      infoMessage.value = ''
      previewKind.value = null
      cachedBlob.value = null
      resolvedFilename.value = props.filename

      if (!canPreviewFile(props.filename)) {
        error.value = 'Este formato no admite previsualización.'
        return
      }

      isLoading.value = true

      try {
        let blob: Blob
        let contentType: string

        if (props.file) {
          blob = props.file
          contentType = props.file.type || 'application/octet-stream'
          resolvedFilename.value = props.file.name
        } else if (props.url) {
          const fetched = await fetchAuthenticatedBlob(props.url, props.filename)
          blob = fetched.blob
          contentType = fetched.contentType
          resolvedFilename.value = fetched.filename
        } else {
          error.value = 'No hay archivo para previsualizar.'
          return
        }

        if (!canPreviewFile(resolvedFilename.value, contentType)) {
          error.value = 'Este formato no admite previsualización.'
          return
        }

        const kind = getPreviewKind(resolvedFilename.value, contentType)
        cachedBlob.value = blob

        // PDF en APK: el WebView no lo muestra bien; dejamos Descargar/Abrir.
        if (isNativeApp() && kind === 'pdf') {
          previewKind.value = null
          infoMessage.value =
            'La vista previa de PDF no está disponible en la app. Usa Descargar para abrirlo o guardarlo.'
          return
        }

        if (!canInlinePreviewInApp(resolvedFilename.value, contentType)) {
          error.value = 'Este formato no admite previsualización.'
          return
        }

        previewKind.value = kind
        objectUrl.value = URL.createObjectURL(blob)
      } catch (caught) {
        error.value = normalizeError(caught).message
      } finally {
        isLoading.value = false
      }
    }

    function revokeObjectUrl(): void {
      if (objectUrl.value) {
        URL.revokeObjectURL(objectUrl.value)
        objectUrl.value = null
      }
    }

    function close(): void {
      emit('update:modelValue', false)
    }

    async function download(): Promise<void> {
      try {
        if (cachedBlob.value) {
          await downloadLocalBlob(
            cachedBlob.value,
            resolvedFilename.value || props.filename,
          )
          return
        }

        if (props.file) {
          await downloadLocalBlob(props.file, props.file.name)
          return
        }

        if (!props.url) {
          return
        }

        await downloadAuthenticatedFile(
          props.url,
          resolvedFilename.value || props.filename,
        )
      } catch (caught) {
        error.value = normalizeError(caught).message
      }
    }

    watch(
      () => [props.modelValue, props.url, props.file, props.filename] as const,
      ([isOpen]) => {
        if (!isOpen) {
          revokeObjectUrl()
          error.value = ''
          infoMessage.value = ''
          previewKind.value = null
          cachedBlob.value = null
          return
        }

        void loadPreview()
      },
    )

    return {
      isLoading,
      error,
      infoMessage,
      objectUrl,
      previewKind,
      close,
      download,
      emit,
    }
  },
})
