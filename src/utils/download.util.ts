import {
  downloadBlobNative,
  fetchAuthenticatedBlobNative,
} from '@/core/shared/native/native-files'
import { isNativeApp } from '@/core/shared/native/bootstrap-native'
import { tokenStorage } from '@/core/shared/adapters/token-storage.adapter'

/**
 * Descarga un archivo autenticado desde la API (blob) y dispara la descarga
 * en el navegador, o el compartir/guardar nativo en Capacitor.
 */
export async function downloadAuthenticatedFile(
  url: string,
  filename: string,
): Promise<void> {
  if (isNativeApp()) {
    const { blob } = await fetchAuthenticatedBlobNative(url, filename)
    await downloadBlobNative(blob, filename)
    return
  }

  const accessToken = tokenStorage.getAccessToken()
  const headers: Record<string, string> = {
    Accept: 'application/octet-stream,*/*',
  }

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`
  }

  const response = await fetch(url, { headers })

  if (!response.ok) {
    throw new Error('No se pudo descargar el archivo.')
  }

  const blob = await response.blob()
  const objectUrl = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = objectUrl
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(objectUrl)
}

/** Descarga un Blob local (p. ej. File del input) según plataforma. */
export async function downloadLocalBlob(
  blob: Blob,
  filename: string,
): Promise<void> {
  if (isNativeApp()) {
    await downloadBlobNative(blob, filename)
    return
  }

  const objectUrl = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = objectUrl
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(objectUrl)
}
