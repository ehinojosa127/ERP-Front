import { CapacitorHttp } from '@capacitor/core'
import { Directory, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

import { tokenStorage } from '@/core/shared/adapters/token-storage.adapter'
import { isNativeApp } from '@/core/shared/native/bootstrap-native'

export interface NativeBlobResult {
  blob: Blob
  contentType: string
  filename: string
}

function headerValue(
  headers: Record<string, string> | undefined,
  name: string,
): string | null {
  if (!headers) {
    return null
  }

  const match = Object.entries(headers).find(
    ([key]) => key.toLowerCase() === name.toLowerCase(),
  )

  return match?.[1] ?? null
}

function decodeHttpBinaryData(data: unknown, contentType: string): Blob {
  if (data instanceof Blob) {
    return data.type ? data : new Blob([data], { type: contentType })
  }

  if (data instanceof ArrayBuffer) {
    return new Blob([data], { type: contentType })
  }

  if (ArrayBuffer.isView(data)) {
    return new Blob([data.buffer as ArrayBuffer], { type: contentType })
  }

  if (Array.isArray(data)) {
    return new Blob([new Uint8Array(data)], { type: contentType })
  }

  if (typeof data === 'string') {
    const base64 = data.includes(',') ? (data.split(',')[1] ?? '') : data
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)

    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index)
    }

    return new Blob([bytes], { type: contentType })
  }

  throw new Error('Respuesta binaria no reconocida.')
}

async function blobToBase64(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer()
  const bytes = new Uint8Array(buffer)
  let binary = ''
  const chunkSize = 0x8000

  for (let index = 0; index < bytes.length; index += chunkSize) {
    const chunk = bytes.subarray(index, index + chunkSize)
    binary += String.fromCharCode(...chunk)
  }

  return btoa(binary)
}

/**
 * Descarga autenticada vía CapacitorHttp.
 * Evita `fetch().blob()` parchado, que en Android suele devolver vacío/corrupto.
 */
export async function fetchAuthenticatedBlobNative(
  url: string,
  filename: string,
): Promise<NativeBlobResult> {
  const accessToken = tokenStorage.getAccessToken()
  const headers: Record<string, string> = {
    Accept: 'application/octet-stream,*/*',
  }

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`
  }

  const response = await CapacitorHttp.get({
    url,
    headers,
    responseType: 'arraybuffer',
  })

  if (response.status < 200 || response.status >= 300) {
    throw new Error('No se pudo cargar el archivo.')
  }

  const contentType =
    headerValue(response.headers, 'Content-Type')?.split(';')[0]?.trim() ||
    'application/octet-stream'

  return {
    blob: decodeHttpBinaryData(response.data, contentType),
    contentType,
    filename,
  }
}

/**
 * Guarda en caché y abre el sheet nativo de compartir/guardar.
 * `<a download>` no funciona en la WebView del APK.
 */
export async function shareBlobNative(
  blob: Blob,
  filename: string,
): Promise<void> {
  const safeName = filename.replace(/[/\\?%*:|"<>]/g, '_').trim() || 'archivo'
  const base64 = await blobToBase64(blob)
  const path = `erp-downloads/${Date.now()}-${safeName}`

  const written = await Filesystem.writeFile({
    path,
    data: base64,
    directory: Directory.Cache,
    recursive: true,
  })

  await Share.share({
    title: safeName,
    url: written.uri,
    dialogTitle: 'Guardar o abrir archivo',
  })
}

export async function downloadBlobNative(
  blob: Blob,
  filename: string,
): Promise<void> {
  if (!isNativeApp()) {
    throw new Error('downloadBlobNative solo aplica en Capacitor.')
  }

  await shareBlobNative(blob, filename)
}
