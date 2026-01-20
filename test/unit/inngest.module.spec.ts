import { Test, TestingModule } from '@nestjs/testing';
import { Inngest } from 'inngest';
import { InngestModule, INNGEST_CLIENT, InngestExplorer } from 'nestjs-inngest';

describe('InngestModule', () => {
  let inngestClient: Inngest;

  beforeEach(() => {
    inngestClient = new Inngest({ id: 'test-app' });
  });

  describe('forRoot', () => {
    it('should provide Inngest client', async () => {
      const module: TestingModule = await Test.createTestingModule({
        imports: [
          InngestModule.forRoot({
            inngest: inngestClient,
          }),
        ],
      }).compile();

      const client = module.get<Inngest>(INNGEST_CLIENT);
      expect(client).toBeDefined();
      expect(client).toBe(inngestClient);
    });

    it('should provide InngestExplorer', async () => {
      const module: TestingModule = await Test.createTestingModule({
        imports: [
          InngestModule.forRoot({
            inngest: inngestClient,
          }),
        ],
      }).compile();

      const explorer = module.get<InngestExplorer>(InngestExplorer);
      expect(explorer).toBeDefined();
    });
  });

  describe('forRootAsync', () => {
    it('should provide Inngest client using useFactory', async () => {
      const module: TestingModule = await Test.createTestingModule({
        imports: [
          InngestModule.forRootAsync({
            useFactory: () => ({
              inngest: inngestClient,
            }),
          }),
        ],
      }).compile();

      const client = module.get<Inngest>(INNGEST_CLIENT);
      expect(client).toBeDefined();
      expect(client).toBe(inngestClient);
    });

    it('should support async factory', async () => {
      const module: TestingModule = await Test.createTestingModule({
        imports: [
          InngestModule.forRootAsync({
            useFactory: async () => {
              // Simulate async operation
              await new Promise((resolve) => setTimeout(resolve, 10));
              return {
                inngest: inngestClient,
              };
            },
          }),
        ],
      }).compile();

      const client = module.get<Inngest>(INNGEST_CLIENT);
      expect(client).toBeDefined();
    });

    it('should support dependency injection in factory', async () => {
      class ConfigService {
        getAppId() {
          return 'test-app';
        }
      }

      const module: TestingModule = await Test.createTestingModule({
        imports: [
          InngestModule.forRootAsync({
            useFactory: (config: ConfigService) => ({
              inngest: new Inngest({ id: config.getAppId() }),
            }),
            inject: [ConfigService],
          }),
        ],
        providers: [ConfigService],
      }).compile();

      const client = module.get<Inngest>(INNGEST_CLIENT);
      expect(client).toBeDefined();
    });
  });
});
