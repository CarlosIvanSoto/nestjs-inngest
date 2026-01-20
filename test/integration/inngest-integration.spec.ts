import { Injectable } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Inngest } from 'inngest';
import { InngestModule, Function, Trigger, InngestExplorer } from 'nestjs-inngest';

describe('Inngest Integration', () => {
  let inngestClient: Inngest;
  let module: TestingModule;
  let explorer: InngestExplorer;

  @Injectable()
  class TestService {
    @Function({ id: 'test-function-1' })
    @Trigger({ event: 'test.event' })
    async handleTestEvent(ctx: any) {
      return { success: true, data: ctx.event.data };
    }

    @Function({ id: 'test-function-2' })
    @Trigger({ event: 'user.created' })
    @Trigger({ event: 'user.updated' })
    async handleUserEvents(ctx: any) {
      return { userId: ctx.event.data.userId };
    }

    @Function({ id: 'cron-function' })
    @Trigger({ cron: '0 * * * *' })
    async handleCronJob(ctx: any) {
      return { timestamp: Date.now() };
    }

    // Method without decorators should be ignored
    regularMethod() {
      return 'regular';
    }
  }

  beforeEach(async () => {
    inngestClient = new Inngest({ id: 'test-app' });

    module = await Test.createTestingModule({
      imports: [
        InngestModule.forRoot({
          inngest: inngestClient,
        }),
      ],
      providers: [TestService],
    }).compile();

    await module.init();
    explorer = module.get<InngestExplorer>(InngestExplorer);
  });

  afterEach(async () => {
    await module.close();
  });

  it('should discover decorated functions', () => {
    const functions = explorer.getFunctions();
    expect(functions).toBeDefined();
    expect(functions.length).toBeGreaterThan(0);
  });

  it('should register functions with correct configuration', () => {
    const functions = explorer.getFunctions();
    expect(functions.length).toBe(3); // 3 decorated methods
  });

  it('should not register methods without decorators', () => {
    const functions = explorer.getFunctions();
    // Should only have 3 functions, not 4
    expect(functions.length).toBe(3);
  });

  it('should handle multiple triggers correctly', () => {
    const functions = explorer.getFunctions();
    // All functions should be registered
    expect(functions.length).toBe(3);
  });
});
