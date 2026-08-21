export const DEFAULT_DEBOUNCE_MS = 350

export interface DebouncedFunction<TArgs extends unknown[]> {
  (...args: TArgs): void
  cancel(): void
}

/**
 * Retrasa la ejecución hasta que dejan de llegar llamadas. Se usa sobre todo
 * en las búsquedas, para no lanzar una petición por cada tecla pulsada.
 */
export function debounce<TArgs extends unknown[]>(
  callback: (...args: TArgs) => void,
  delayMs: number = DEFAULT_DEBOUNCE_MS,
): DebouncedFunction<TArgs> {
  let timeoutId: ReturnType<typeof setTimeout> | null = null

  const debounced = (...args: TArgs): void => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId)
    }

    timeoutId = setTimeout(() => {
      timeoutId = null
      callback(...args)
    }, delayMs)
  }

  debounced.cancel = (): void => {
    if (timeoutId !== null) {
      clearTimeout(timeoutId)
      timeoutId = null
    }
  }

  return debounced
}
