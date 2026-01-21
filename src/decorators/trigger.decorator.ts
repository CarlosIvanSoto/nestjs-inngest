import { SetMetadata } from "@nestjs/common";
import { InngestTriggerConfig } from "../interfaces/trigger-config.interface";
import { INNGEST_TRIGGER } from "../inngest.constant";

/**
 * Decorador para definir el trigger de una función de Inngest
 * Sin tipado de eventos (uso genérico)
 * 
 * @example
 * ```typescript
 * @InngestTrigger({ event: 'user/signup' })
 * @InngestFunction({ id: 'send-welcome-email' })
 * async sendWelcomeEmail() {
 *   // implementation
 * }
 * ```
 */
export function InngestTrigger<TEventName extends string = string>(
  config: InngestTriggerConfig<TEventName>
): MethodDecorator {
  return SetMetadata(INNGEST_TRIGGER, config)
}
