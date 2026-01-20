import { DynamicModule, Global, Module, Provider, Type } from '@nestjs/common';
import { DiscoveryModule } from '@nestjs/core';
import { Inngest } from 'inngest';
import { INNGEST_CLIENT, INNGEST_MODULE_OPTIONS } from './constants';
import {
  InngestModuleAsyncOptions,
  InngestModuleOptions,
  InngestOptionsFactory,
} from './interfaces/inngest-module-options.interface';
import { InngestExplorer } from './inngest.explorer';
import { InngestService } from './inngest.service';

/**
 * Global module for Inngest integration
 * Use the .forRoot() or .forRootAsync() pattern to configure
 */
@Global()
@Module({})
export class InngestModule {
  /**
   * Configure the Inngest module with synchronous options
   * 
   * @param options - Configuration options including the Inngest client
   * 
   * @example
   * ```typescript
   * import { Inngest } from 'inngest';
   * 
   * @Module({
   *   imports: [
   *     InngestModule.forRoot({
   *       inngest: new Inngest({ id: 'my-app' }),
   *     }),
   *   ],
   * })
   * export class AppModule {}
   * ```
   */
  static forRoot(options: InngestModuleOptions): DynamicModule {
    const inngestProvider: Provider = {
      provide: INNGEST_CLIENT,
      useValue: options.inngest,
    };

    const optionsProvider: Provider = {
      provide: INNGEST_MODULE_OPTIONS,
      useValue: options,
    };

    return {
      module: InngestModule,
      imports: [DiscoveryModule],
      providers: [inngestProvider, optionsProvider, InngestExplorer, InngestService],
      exports: [inngestProvider, InngestExplorer, InngestService],
    };
  }

  /**
   * Configure the Inngest module with asynchronous options
   * 
   * @param options - Async configuration options
   * 
   * @example Using useFactory
   * ```typescript
   * @Module({
   *   imports: [
   *     InngestModule.forRootAsync({
   *       imports: [ConfigModule],
   *       useFactory: (configService: ConfigService) => ({
   *         inngest: new Inngest({ 
   *           id: configService.get('INNGEST_APP_ID'),
   *           eventKey: configService.get('INNGEST_EVENT_KEY'),
   *         }),
   *       }),
   *       inject: [ConfigService],
   *     }),
   *   ],
   * })
   * export class AppModule {}
   * ```
   * 
   * @example Using useClass
   * ```typescript
   * @Injectable()
   * class InngestConfigService implements InngestOptionsFactory {
   *   createInngestOptions(): InngestModuleOptions {
   *     return {
   *       inngest: new Inngest({ id: 'my-app' }),
   *     };
   *   }
   * }
   * 
   * @Module({
   *   imports: [
   *     InngestModule.forRootAsync({
   *       useClass: InngestConfigService,
   *     }),
   *   ],
   * })
   * export class AppModule {}
   * ```
   */
  static forRootAsync(options: InngestModuleAsyncOptions): DynamicModule {
    const asyncProviders = this.createAsyncProviders(options);

    const inngestProvider: Provider = {
      provide: INNGEST_CLIENT,
      useFactory: (moduleOptions: InngestModuleOptions) => moduleOptions.inngest,
      inject: [INNGEST_MODULE_OPTIONS],
    };

    return {
      module: InngestModule,
      imports: [...(options.imports || []), DiscoveryModule],
      providers: [...asyncProviders, inngestProvider, InngestExplorer, InngestService],
      exports: [inngestProvider, InngestExplorer, InngestService],
    };
  }

  /**
   * Create async providers based on the configuration
   */
  private static createAsyncProviders(options: InngestModuleAsyncOptions): Provider[] {
    if (options.useFactory) {
      return [
        {
          provide: INNGEST_MODULE_OPTIONS,
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
      ];
    }

    const useClass = options.useClass || options.useExisting;
    if (!useClass) {
      throw new Error(
        'Invalid InngestModule async configuration. Must provide useFactory, useClass, or useExisting.',
      );
    }

    return [
      {
        provide: INNGEST_MODULE_OPTIONS,
        useFactory: async (optionsFactory: InngestOptionsFactory) =>
          await optionsFactory.createInngestOptions(),
        inject: [useClass],
      },
      ...(options.useClass
        ? [
          {
            provide: useClass,
            useClass: useClass,
          },
        ]
        : []),
    ];
  }
}
