import { Inject, Injectable } from '@nestjs/common';
import { Inngest } from 'inngest';
import { INNGEST_CLIENT } from './constants';
import { InngestExplorer } from './inngest.explorer';

/**
 * Service to interact with Inngest client and get registered functions
 */
@Injectable()
export class InngestService {
  constructor(
    @Inject(INNGEST_CLIENT) private readonly inngest: Inngest,
    private readonly explorer: InngestExplorer,
  ) { }

  /**
   * Get the Inngest client instance
   */
  getClient(): Inngest {
    return this.inngest;
  }

  /**
   * Get all registered Inngest functions
   * Use this to serve functions with Express or Fastify
   * 
   * @example Fastify
   * ```typescript
   * import { fastifyPlugin as inngestFastify } from 'inngest/fastify';
   * 
   * const inngestService = app.get(InngestService);
   * app.register(inngestFastify, {
   *   client: inngestService.getClient(),
   *   functions: inngestService.getFunctions(),
   * });
   * ```
   * 
   * @example Express
   * ```typescript
   * import { serve } from 'inngest/express';
   * 
   * const inngestService = app.get(InngestService);
   * app.use('/api/inngest', serve({
   *   client: inngestService.getClient(),
   *   functions: inngestService.getFunctions(),
   * }));
   * ```
   */
  getFunctions() {
    return this.explorer.getFunctions();
  }
}

