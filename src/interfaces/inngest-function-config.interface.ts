import type { Inngest } from 'inngest';

// Extract types from Inngest SDK createFunction method
type InngestFunctionOptions = Parameters<Inngest['createFunction']>[0];

/**
 * Configuration for an Inngest function
 * Uses types directly from the Inngest SDK for compatibility
 */
export interface InngestFunctionConfig {
  /**
   * Unique identifier for the function
   */
  id: string;

  /**
   * Optional human-readable name for the function
   */
  name?: string;

  /**
   * Optional concurrency configuration
   */
  concurrency?: InngestFunctionOptions['concurrency'];

  /**
   * Optional rate limit configuration
   */
  rateLimit?: InngestFunctionOptions['rateLimit'];

  /**
   * Optional throttle configuration
   */
  throttle?: InngestFunctionOptions['throttle'];

  /**
   * Optional batch configuration
   */
  batchEvents?: InngestFunctionOptions['batchEvents'];

  /**
   * Optional debounce configuration
   */
  debounce?: InngestFunctionOptions['debounce'];

  /**
   * Optional cancellation configuration
   */
  cancelOn?: InngestFunctionOptions['cancelOn'];

  /**
   * Optional retry configuration (0-20)
   */
  retries?: InngestFunctionOptions['retries'];
}

/**
 * Configuration for an event trigger
 */
export interface InngestTriggerConfig {
  /**
   * Event name or pattern to trigger on
   */
  event?: string;

  /**
   * Cron schedule expression
   */
  cron?: string;

  /**
   * Optional condition expression
   */
  if?: string;
}

/**
 * Metadata stored by decorators
 */
export interface InngestFunctionMetadata {
  config: InngestFunctionConfig;
  triggers: InngestTriggerConfig[];
  methodName: string;
  target: any;
}

