import { SetMetadata } from "@nestjs/common"
import { GetEvents, Inngest } from "inngest"
import { InngestTriggerConfig } from "../interfaces/trigger-config.interface"
import { INNGEST_TRIGGER } from "../inngest.constant"
import { InngestFunction } from "../decorators/function.decorator"

/**
 * Factory para crear decoradores tipados basados en un cliente de Inngest
 * Esto proporciona autocompletado para nombres de eventos
 * 
 * @example
 * ```typescript
 * // Primero defines tus tipos de eventos
 * type Events = {
 *   'user/signup': { data: { email: string; name: string } }
 *   'user/login': { data: { email: string } }
 * }
 * 
 * // Creas tu cliente
 * const inngest = new Inngest({
 *   id: 'my-app',
 *   schemas: new EventSchemas().fromRecord<Events>()
 * })
 * 
 * // Creas decoradores tipados
 * const { Trigger, Function } = createInngestDecorators(inngest)
 * 
 * // Ahora tienes autocompletado de eventos
 * @Trigger({ event: 'user/signup' }) // ✅ autocompletado
 * @Function({ id: 'send-welcome-email' })
 * async sendWelcomeEmail() {}
 * ```
 */
export function createInngestDecorators<
  TInngestClient extends Inngest.Any
>(client: TInngestClient) {
  type Events = GetEvents<TInngestClient>
  type EventNames = keyof Events

  return {
    /**
     * Decorador de trigger tipado basado en los eventos del cliente
     */
    Trigger: function <TEventName extends EventNames>(
      config: InngestTriggerConfig<TEventName & string>
    ): MethodDecorator {
      return SetMetadata(INNGEST_TRIGGER, config)
    },

    /**
     * Decorador de función (re-exportado para conveniencia)
     */
    Function: InngestFunction,
  }
}