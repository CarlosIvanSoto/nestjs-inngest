import type { Context, Inngest } from 'inngest';

/**
 * Type helper for typing the Inngest context in your functions
 * 
 * @example
 * ```typescript
 * @Function({ id: 'my-function' })
 * @Trigger({ event: 'user.created' })
 * async handleUserCreated(
 *   ctx: InngestContext<{ name: 'user.created'; data: { userId: string } }>
 * ) {
 *   const userId = ctx.event.data.userId;
 *   await ctx.step.run('send-email', async () => {
 *     // Send email
 *   });
 * }
 * ```
 */
export type InngestContext<TEvent extends Inngest.Any = any> = Context<TEvent>;

/**
 * Helper type to extract event data type
 */
export type EventData<T> = T extends { data: infer D } ? D : never;

/**
 * Helper type for step utilities
 */
export type StepTools = Context['step'];

