import { GetEvents, Inngest } from "inngest"

/**
 * Tipo de utilidad para handlers de funciones de Inngest
 * Extrae los tipos correctos del evento
 */
export type InngestHandler<
  TInngestClient extends Inngest.Any,
  TEventName extends keyof GetEvents<TInngestClient>
> = (context: {
  event: GetEvents<TInngestClient>[TEventName]
  step: any // Podemos expandir esto con GetStepTools si es necesario
  runId: string
  attempt: number
}) => Promise<any>

// ============================================================================
// EJEMPLO DE USO
// ============================================================================

/**
 * EJEMPLO DE IMPLEMENTACIÓN:
 * 
 * // 1. Define tus eventos
 * type Events = {
 *   'user/signup': { 
 *     data: { 
 *       email: string
 *       name: string
 *       userId: string
 *     } 
 *   }
 *   'user/login': { 
 *     data: { 
 *       email: string
 *       userId: string
 *     } 
 *   }
 * }
 * 
 * // 2. Crea tu cliente
 * export const inngest = new Inngest({
 *   id: 'my-app',
 *   schemas: new EventSchemas().fromRecord<Events>()
 * })
 * 
 * // 3. Crea decoradores tipados
 * export const { 
 *   Trigger, 
 *   Function 
 * } = createTypedDecorators(inngest)
 * 
 * // 4. Úsalos en tu servicio
 * @Injectable()
 * export class UserService {
 *   @Trigger({ event: 'user/signup' })
 *   @Function({ 
 *     id: 'send-welcome-email',
 *     retries: 3
 *   })
 *   async sendWelcomeEmail({ event, step }: Parameters<InngestHandler<typeof inngest, 'user/signup'>>[0]) {
 *     await step.run('send-email', async () => {
 *       // event.data.email tiene tipado fuerte ✅
 *       // event.data.name tiene tipado fuerte ✅
 *       return await this.emailService.send(event.data.email, event.data.name)
 *     })
 *   }
 * }
 */
