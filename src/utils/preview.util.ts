import { fetchAuthenticatedBlobNative } from '@/core/shared/native/native-files'
import { isNativeApp } from '@/core/shared/native/bootstrap-native'
import { tokenStorage } from '@/core/shared/adapters/token-storage.adapter'

export type PreviewKind = 'pdf' | 'image'

const PREVIEW_IMAGE_EXTENSIONS = new Set(['png', 'jpg', 'jpeg'])

export function getPreviewKind(
  filename: string,
  mimeType?: string | null,
): PreviewKind | null {
  const extension = filename.split('.').pop()?.toLowerCase() ?? ''

  if (mimeType === 'application/pdf' || extension === 'pdf') {
    return 'pdf'
  }

  if (
    PREVIEW_IMAGE_EXTENSIONS.has(extension) ||
    (mimeType?.startsWith('image/') &&
      !mimeType.includes('webp') &&
      PREVIEW_IMAGE_EXTENSIONS.has(mimeType.split('/')[1] ?? ''))
  ) {
    return 'image'
  }

  if (PREVIEW_IMAGE_EXTENSIONS.has(extension)) {
    return 'image'
  }

  return null
}

export function canPreviewFile(
  filename: string,
  mimeType?: string | null,
): boolean {
  return getPreviewKind(filename, mimeType) !== null
}

/**
 * En Capacitor, el WebView de Android no renderiza PDF en iframe de forma fiable.
 * Las imágenes sí se pueden previsualizar in-app.
 */
export function canInlinePreviewInApp(
  filename: string,
  mimeType?: string | null,
): boolean {
  const kind = getPreviewKind(filename, mimeType)

  if (!kind) {
    return false
  }

  if (isNativeApp() && kind === 'pdf') {
    return false
  }

  return true
}

export interface AuthenticatedBlobResult {
  blob: Blob
  contentType: string
  filename: string
}

export async function fetchAuthenticatedBlob(
  url: string,
  filename: string,
): Promise<AuthenticatedBlobResult> {
  if (isNativeApp()) {
    return fetchAuthenticatedBlobNative(url, filename)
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
    throw new Error('No se pudo cargar el archivo para previsualización.')
  }

  const blob = await response.blob()
  const contentType =
    response.headers.get('Content-Type')?.split(';')[0]?.trim() ??
    blob.type ??
    'application/octet-stream'

  return {
    blob,
    contentType,
    filename,
  }
}
