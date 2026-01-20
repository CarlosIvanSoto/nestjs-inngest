import 'reflect-metadata';
import { InngestTriggerConfig } from '../interfaces/inngest-function-config.interface';
import { INNGEST_TRIGGERS_METADATA } from '../constants';

/**
 * Decorator to define triggers for an Inngest function
 * Can be used multiple times on the same method to define multiple triggers
 * 
 * @param config - Configuration for the trigger (event or cron)
 * 
 * @example Event trigger
 * ```typescript
 * @Function({ id: 'process-order' })
 * @Trigger({ event: 'order.created' })
 * async processOrder(ctx: InngestContext<OrderCreatedEvent>) {
 *   // Process order
 * }
 * ```
 * 
 * @example Cron trigger
 * ```typescript
 * @Function({ id: 'daily-report' })
 * @Trigger({ cron: '0 9 * * *' })
 * async generateDailyReport(ctx: InngestContext) {
 *   // Generate report
 * }
 * ```
 * 
 * @example Multiple triggers
 * ```typescript
 * @Function({ id: 'sync-data' })
 * @Trigger({ event: 'data.changed' })
 * @Trigger({ cron: '0 * * * *' })
 * async syncData(ctx: InngestContext) {
 *   // Sync data
 * }
 * ```
 * 
 * @example Conditional trigger
 * ```typescript
 * @Function({ id: 'handle-premium-user' })
 * @Trigger({ event: 'user.updated', if: 'event.data.plan == "premium"' })
 * async handlePremiumUser(ctx: InngestContext) {
 *   // Handle premium user
 * }
 * ```
 */
export function Trigger(config: InngestTriggerConfig): MethodDecorator {
  return (target: any, propertyKey: string | symbol, descriptor: PropertyDescriptor) => {
    // Get existing triggers or initialize empty array
    const existingTriggers: InngestTriggerConfig[] =
      Reflect.getMetadata(INNGEST_TRIGGERS_METADATA, target, propertyKey) || [];

    // Add new trigger to the list
    const triggers = [...existingTriggers, config];

    // Store updated triggers as metadata
    Reflect.defineMetadata(INNGEST_TRIGGERS_METADATA, triggers, target, propertyKey);

    return descriptor;
  };
}
