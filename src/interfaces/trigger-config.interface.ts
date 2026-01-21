/**
 * Configuración del trigger de Inngest
 */
export interface InngestTriggerConfig<TEventName extends string = string> {
  /** Nombre del evento que dispara la función */
  event: TEventName
  /** Expresión opcional para filtrar eventos */
  if?: string
  /** Configuración de cron (alternativa a event) */
  cron?: string
}
