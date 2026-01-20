import 'reflect-metadata';
import { Trigger, INNGEST_TRIGGERS_METADATA, InngestTriggerConfig } from 'nestjs-inngest';

describe('Trigger Decorator', () => {
  class TestService {
    @Trigger({ event: 'user.created' })
    singleTrigger() {
      return 'single';
    }

    @Trigger({ event: 'order.created' })
    @Trigger({ event: 'order.updated' })
    multipleTriggers() {
      return 'multiple';
    }

    @Trigger({ cron: '0 9 * * *' })
    cronTrigger() {
      return 'cron';
    }

    @Trigger({ event: 'user.updated', if: 'event.data.premium == true' })
    conditionalTrigger() {
      return 'conditional';
    }
  }

  it('should attach single trigger metadata', () => {
    const metadata: InngestTriggerConfig[] = Reflect.getMetadata(
      INNGEST_TRIGGERS_METADATA,
      TestService.prototype,
      'singleTrigger',
    );

    expect(metadata).toBeDefined();
    expect(metadata).toHaveLength(1);
    expect(metadata[0].event).toBe('user.created');
  });

  it('should support multiple triggers on the same method', () => {
    const metadata: InngestTriggerConfig[] = Reflect.getMetadata(
      INNGEST_TRIGGERS_METADATA,
      TestService.prototype,
      'multipleTriggers',
    );

    expect(metadata).toBeDefined();
    expect(metadata).toHaveLength(2);
    expect(metadata[0].event).toBe('order.created');
    expect(metadata[1].event).toBe('order.updated');
  });

  it('should support cron triggers', () => {
    const metadata: InngestTriggerConfig[] = Reflect.getMetadata(
      INNGEST_TRIGGERS_METADATA,
      TestService.prototype,
      'cronTrigger',
    );

    expect(metadata).toBeDefined();
    expect(metadata).toHaveLength(1);
    expect(metadata[0].cron).toBe('0 9 * * *');
  });

  it('should support conditional triggers', () => {
    const metadata: InngestTriggerConfig[] = Reflect.getMetadata(
      INNGEST_TRIGGERS_METADATA,
      TestService.prototype,
      'conditionalTrigger',
    );

    expect(metadata).toBeDefined();
    expect(metadata).toHaveLength(1);
    expect(metadata[0].event).toBe('user.updated');
    expect(metadata[0].if).toBe('event.data.premium == true');
  });

  it('should not affect method execution', () => {
    const service = new TestService();
    expect(service.singleTrigger()).toBe('single');
    expect(service.multipleTriggers()).toBe('multiple');
  });
});
