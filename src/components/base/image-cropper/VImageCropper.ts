import { computed, defineComponent, onMounted, onUnmounted, ref, watch, type PropType } from 'vue'

import VButton from '@/components/base/button/VButton.vue'

export default defineComponent({
  name: 'VImageCropper',

  components: {
    VButton,
  },

  props: {
    modelValue: { type: Boolean, required: true },
    sourceFile: { type: Object as PropType<File | null>, required: true },
    outputSize: { type: Number, default: 256 },
  },

  emits: ['update:modelValue', 'confirm', 'cancel'],

  setup(props, { emit }) {
    const canvasRef = ref<HTMLCanvasElement | null>(null)
    const image = ref<HTMLImageElement | null>(null)
    const scale = ref(1)
    const offsetX = ref(0)
    const offsetY = ref(0)
    const isDragging = ref(false)
    const lastPointer = ref({ x: 0, y: 0 })
    const errorMessage = ref('')

    const CROP_SIZE = 280

    const isOpen = computed({
      get: () => props.modelValue,
      set: (value: boolean) => emit('update:modelValue', value),
    })

    function close(): void {
      isOpen.value = false
      emit('cancel')
    }

    function draw(): void {
      const canvas = canvasRef.value
      const img = image.value

      if (!canvas || !img) {
        return
      }

      const ctx = canvas.getContext('2d')

      if (!ctx) {
        return
      }

      const size = CROP_SIZE
      canvas.width = size
      canvas.height = size

      ctx.fillStyle = '#111'
      ctx.fillRect(0, 0, size, size)

      const drawW = img.naturalWidth * scale.value
      const drawH = img.naturalHeight * scale.value
      const x = (size - drawW) / 2 + offsetX.value
      const y = (size - drawH) / 2 + offsetY.value

      ctx.drawImage(img, x, y, drawW, drawH)

      // Marco circular de recorte.
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0, size, size)
      ctx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2, true)
      ctx.fillStyle = 'rgba(0,0,0,0.45)'
      ctx.fill('evenodd')
      ctx.restore()

      ctx.strokeStyle = 'rgba(255,255,255,0.85)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2)
      ctx.stroke()
    }

    async function loadFile(file: File): Promise<void> {
      errorMessage.value = ''
      const url = URL.createObjectURL(file)

      try {
        const img = new Image()
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve()
          img.onerror = () => reject(new Error('No se pudo cargar la imagen.'))
          img.src = url
        })
        image.value = img
        const fit = Math.max(CROP_SIZE / img.naturalWidth, CROP_SIZE / img.naturalHeight)
        scale.value = fit
        offsetX.value = 0
        offsetY.value = 0
        draw()
      } catch {
        errorMessage.value = 'No se pudo cargar la imagen seleccionada.'
      } finally {
        URL.revokeObjectURL(url)
      }
    }

    function onPointerDown(event: PointerEvent): void {
      isDragging.value = true
      lastPointer.value = { x: event.clientX, y: event.clientY }
      ;(event.target as HTMLElement).setPointerCapture?.(event.pointerId)
    }

    function onPointerMove(event: PointerEvent): void {
      if (!isDragging.value) {
        return
      }

      offsetX.value += event.clientX - lastPointer.value.x
      offsetY.value += event.clientY - lastPointer.value.y
      lastPointer.value = { x: event.clientX, y: event.clientY }
      draw()
    }

    function onPointerUp(): void {
      isDragging.value = false
    }

    function onWheel(event: WheelEvent): void {
      event.preventDefault()
      const delta = event.deltaY > 0 ? 0.92 : 1.08
      scale.value = Math.min(4, Math.max(0.2, scale.value * delta))
      draw()
    }

    async function confirmCrop(): Promise<void> {
      const source = canvasRef.value
      const img = image.value

      if (!source || !img) {
        return
      }

      const out = document.createElement('canvas')
      out.width = props.outputSize
      out.height = props.outputSize
      const ctx = out.getContext('2d')

      if (!ctx) {
        return
      }

      // Renderizar solo el área recortada (sin mascara visual).
      const drawW = img.naturalWidth * scale.value
      const drawH = img.naturalHeight * scale.value
      const x = (CROP_SIZE - drawW) / 2 + offsetX.value
      const y = (CROP_SIZE - drawH) / 2 + offsetY.value

      const ratio = props.outputSize / CROP_SIZE
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, out.width, out.height)
      ctx.drawImage(
        img,
        x * ratio,
        y * ratio,
        drawW * ratio,
        drawH * ratio,
      )

      // Enmascarar circular.
      const clip = document.createElement('canvas')
      clip.width = props.outputSize
      clip.height = props.outputSize
      const clipCtx = clip.getContext('2d')

      if (!clipCtx) {
        return
      }

      clipCtx.drawImage(out, 0, 0)
      clipCtx.globalCompositeOperation = 'destination-in'
      clipCtx.beginPath()
      clipCtx.arc(
        props.outputSize / 2,
        props.outputSize / 2,
        props.outputSize / 2,
        0,
        Math.PI * 2,
      )
      clipCtx.fill()

      const blob = await new Promise<Blob | null>((resolve) =>
        clip.toBlob((result) => resolve(result), 'image/jpeg', 0.9),
      )

      if (!blob) {
        errorMessage.value = 'No se pudo generar la imagen recortada.'
        return
      }

      emit('confirm', blob)
      isOpen.value = false
    }

    watch(
      () => [props.modelValue, props.sourceFile] as const,
      ([open, file]) => {
        if (open && file) {
          void loadFile(file)
        }
      },
    )

    onMounted(() => {
      if (props.modelValue && props.sourceFile) {
        void loadFile(props.sourceFile)
      }
    })

    onUnmounted(() => {
      image.value = null
    })

    return {
      canvasRef,
      errorMessage,
      CROP_SIZE,
      close,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onWheel,
      confirmCrop,
    }
  },
})
