import { ModuleMetadata, Type } from '@nestjs/common';
import { Inngest } from 'inngest';

/**
 * Options for configuring the InngestModule
 */
export interface InngestModuleOptions {
  /**
   * The Inngest client instance
   */
  inngest: Inngest;

  /**
   * Optional: Enable automatic function discovery
   * @default true
   */
  autoDiscover?: boolean;
}

/**
 * Async options for configuring the InngestModule
 */
export interface InngestModuleAsyncOptions extends Pick<ModuleMetadata, 'imports'> {
  /**
   * Factory function to create InngestModuleOptions
   */
  useFactory?: (...args: any[]) => Promise<InngestModuleOptions> | InngestModuleOptions;

  /**
   * Dependencies to inject into the factory function
   */
  inject?: any[];

  /**
   * Use an existing class to provide options
   */
  useExisting?: Type<InngestOptionsFactory>;

  /**
   * Use a class to provide options
   */
  useClass?: Type<InngestOptionsFactory>;
}

/**
 * Interface for classes that provide InngestModuleOptions
 */
export interface InngestOptionsFactory {
  createInngestOptions(): Promise<InngestModuleOptions> | InngestModuleOptions;
}
