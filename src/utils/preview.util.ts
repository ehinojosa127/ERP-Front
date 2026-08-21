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

export interface AuthenticatedBlobResult {
  blob: Blob
  contentType: string
  filename: string
}

export async function fetchAuthenticatedBlob(
  url: string,
  filename: string,
): Promise<AuthenticatedBlobResult> {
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
