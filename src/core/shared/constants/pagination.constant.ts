/**
 * Paginación compartida por todos los listados. El backend usa los mismos
 * valores en `config/pagination.php`; aquí se envían explícitamente para que
 * la vista nunca dependa del default del servidor.
 */
export const FIRST_PAGE = 1

export const DEFAULT_PAGE_SIZE = 10

/**
 * Tope de resultados para selectores/lookups. Alineado a
 * `config/pagination.php` → `max_page_size` del backend.
 */
export const LOOKUP_PAGE_SIZE = 100
