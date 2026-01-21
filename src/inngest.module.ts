import { DynamicModule, Global, Inject, MiddlewareConsumer, Module, Provider } from '@nestjs/common'
import { DiscoveryModule, DiscoveryService } from '@golevelup/nestjs-discovery'
import { Inngest } from 'inngest'
import { serve } from 'inngest/express'
import { InngestModuleOptions } from './interfaces/module-options.interface'
import { INNGEST_CLIENT, INNGEST_FUNCTION, INNGEST_MODULE_OPTIONS, INNGEST_TRIGGER } from './inngest.constant'

@Global()
@Module({})
export class InngestModule {
  constructor(
    @Inject(DiscoveryService) private readonly discover: DiscoveryService,
    @Inject(INNGEST_CLIENT) private readonly inngest: Inngest,
    @Inject(INNGEST_MODULE_OPTIONS) private readonly options: Omit<InngestModuleOptions, 'client'>,
  ) { }

  static forRoot({ client, ...options }: InngestModuleOptions): DynamicModule {
    const clientProvider: Provider = {
      provide: INNGEST_CLIENT,
      useValue: client,
    }
    const optionsProvider: Provider = {
      provide: INNGEST_MODULE_OPTIONS,
      useValue: options,
    }

    return {
      imports: [DiscoveryModule],
      module: InngestModule,
      providers: [clientProvider, optionsProvider],
      exports: [],
      global: true,
    }
  }

  public async configure(consumer: MiddlewareConsumer) {
    const [functions, triggers] = await Promise.all([
      Promise.all([
        this.discover.controllerMethodsWithMetaAtKey(INNGEST_FUNCTION),
        this.discover.providerMethodsWithMetaAtKey(INNGEST_FUNCTION),
      ]),
      Promise.all([
        this.discover.controllerMethodsWithMetaAtKey(INNGEST_TRIGGER),
        this.discover.providerMethodsWithMetaAtKey(INNGEST_TRIGGER),
      ]),
    ]);

    const handlers = functions.flat().map((func) => {
      const trigger = triggers
        .flat()
        .find(
          (each) =>
            each.discoveredMethod.handler == func.discoveredMethod.handler,
        );

      return this.inngest.createFunction(
        // @ts-ignore
        func.meta,
        trigger?.meta,
        func.discoveredMethod.handler.bind(
          func.discoveredMethod.parentClass.instance,
        ),
      );
    });

    consumer
      .apply(
        serve({
          client: this.inngest,
          functions: handlers,
        }),
      )
      .forRoutes(this.options.path ?? '/api/inngest');
    console.log(handlers.map(f => f.opts.id))
  }
}
