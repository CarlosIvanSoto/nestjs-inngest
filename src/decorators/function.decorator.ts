
import { SetMetadata } from "@nestjs/common";
import { InngestFunctionConfig } from "../interfaces/function-config.interface";
import { INNGEST_FUNCTION } from "../inngest.constant";

/**
 * Decorador para definir una función de Inngest con tipado fuerte
 * 
 * @example
 * ```typescript
 * @InngestFunction({ 
 *   id: 'send-welcome-email',
 *   retries: 3 
 * })
 * async sendWelcomeEmail() {
 *   // implementation
 * }
 * ```
 */
export function InngestFunction(config: InngestFunctionConfig): MethodDecorator {
  return SetMetadata(INNGEST_FUNCTION, config)
}
