/**
 * Configuración de la función de Inngest
 */
export interface InngestFunctionConfig {
  /** ID único de la función */
  id: string
  /** Nombre opcional de la función (v2 style) */
  name?: string
  /** Configuración de reintentos */
  retries?: number
  /** Configuración de concurrencia */
  concurrency?: {
    limit: number
    key?: string
  }
  /** Configuración de rate limiting */
  rateLimit?: {
    limit: number
    period: string
    key?: string
  }
  /** Configuración de batching */
  batchEvents?: {
    maxSize: number
    timeout: string
  }
  /** Configuración de cancelación */
  cancelOn?: Array<{
    event: string
    timeout?: string
    match?: string
  }>
  /** Debounce configuration */
  debounce?: {
    period: string
    key?: string
  }
}
