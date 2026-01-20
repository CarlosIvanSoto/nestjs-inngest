import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { DiscoveryService, MetadataScanner, ModuleRef } from '@nestjs/core';
import { InstanceWrapper } from '@nestjs/core/injector/instance-wrapper';
import { Inngest } from 'inngest';
import { INNGEST_CLIENT, INNGEST_FUNCTION_METADATA, INNGEST_TRIGGERS_METADATA } from './constants';
import {
  InngestFunctionConfig,
  InngestTriggerConfig,
} from './interfaces/inngest-function-config.interface';

/**
 * Service responsible for discovering and registering Inngest functions
 * decorated with @Function and @Trigger decorators
 */
@Injectable()
export class InngestExplorer implements OnModuleInit {
  private readonly logger = new Logger(InngestExplorer.name);
  private readonly functions: any[] = [];

  constructor(
    private readonly discoveryService: DiscoveryService,
    private readonly metadataScanner: MetadataScanner,
    private readonly moduleRef: ModuleRef,
    @Inject(INNGEST_CLIENT) private readonly inngest: Inngest
  ) { }

  async onModuleInit() {
    await this.explore();
  }

  /**
   * Discover all methods decorated with @Function and @Trigger
   */
  private async explore() {
    const providers: InstanceWrapper[] = this.discoveryService.getProviders();

    for (const wrapper of providers) {
      const { instance } = wrapper;
      if (!instance || !Object.getPrototypeOf(instance)) {
        continue;
      }

      const prototype = Object.getPrototypeOf(instance);
      const methodNames = this.metadataScanner.getAllMethodNames(prototype);

      for (const methodName of methodNames) {
        await this.registerFunctionIfDecorated(instance, prototype, methodName);
      }
    }

    this.logger.log(`Discovered and registered ${this.functions.length} Inngest function(s)`);
  }

  /**
   * Register a function if it has the required decorators
   */
  private async registerFunctionIfDecorated(
    instance: any,
    prototype: any,
    methodName: string,
  ): Promise<void> {
    const functionConfig: InngestFunctionConfig | undefined = Reflect.getMetadata(
      INNGEST_FUNCTION_METADATA,
      prototype,
      methodName,
    );

    const triggers: InngestTriggerConfig[] | undefined = Reflect.getMetadata(
      INNGEST_TRIGGERS_METADATA,
      prototype,
      methodName,
    );

    if (!functionConfig || !triggers || triggers.length === 0) {
      return;
    }

    this.logger.debug(
      `Registering Inngest function: ${functionConfig.id} with ${triggers.length} trigger(s)`,
    );

    // Create the Inngest function
    // Pass config as-is to avoid type conflicts
    const inngestFunction = this.inngest.createFunction(
      functionConfig as any,
      this.buildTriggerConfig(triggers),
      async (context: any) => {
        // Bind the method to the instance and call it with the context
        return await instance[methodName].call(instance, context);
      },
    );

    this.functions.push(inngestFunction);
  }

  /**
   * Build trigger configuration for Inngest
   */
  private buildTriggerConfig(triggers: InngestTriggerConfig[]): any {
    if (triggers.length === 1) {
      const trigger = triggers[0];
      if (trigger.event) {
        return { event: trigger.event, if: trigger.if };
      }
      if (trigger.cron) {
        return { cron: trigger.cron };
      }
    }

    // Multiple triggers
    return triggers.map((trigger) => {
      if (trigger.event) {
        return { event: trigger.event, if: trigger.if };
      }
      if (trigger.cron) {
        return { cron: trigger.cron };
      }
      return trigger;
    });
  }

  /**
   * Get all registered functions
   */
  getFunctions() {
    return this.functions;
  }
}
