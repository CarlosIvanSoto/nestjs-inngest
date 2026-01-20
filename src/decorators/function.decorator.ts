import 'reflect-metadata';
import { InngestFunctionConfig } from '../interfaces/inngest-function-config.interface';
import { INNGEST_FUNCTION_METADATA } from '../constants';

/**
 * Decorator to mark a method as an Inngest function
 * 
 * @param config - Configuration for the Inngest function
 * 
 * @example
 * ```typescript
 * @Injectable()
 * export class UserService {
 *   @Function({ id: 'send-welcome-email', name: 'Send Welcome Email' })
 *   @Trigger({ event: 'user.created' })
 *   async sendWelcomeEmail(ctx: InngestContext<UserCreatedEvent>) {
 *     await ctx.step.run('send-email', async () => {
 *       // Send email logic
 *     });
 *   }
 * }
 * ```
 */
export function Function(config: InngestFunctionConfig): MethodDecorator {
  return (target: any, propertyKey: string | symbol, descriptor: PropertyDescriptor) => {
    // Store function configuration as metadata
    Reflect.defineMetadata(INNGEST_FUNCTION_METADATA, config, target, propertyKey);

    return descriptor;
  };
}
