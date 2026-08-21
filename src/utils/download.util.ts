import { tokenStorage } from '@/core/shared/adapters/token-storage.adapter'

/**
 * Descarga un archivo autenticado desde la API (blob) y dispara la descarga en el navegador.
 */
export async function downloadAuthenticatedFile(
  url: string,
  filename: string,
): Promise<void> {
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
