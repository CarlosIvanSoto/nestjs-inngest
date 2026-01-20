import 'reflect-metadata';
import { Function, INNGEST_FUNCTION_METADATA, InngestFunctionConfig } from 'nestjs-inngest';

describe('Function Decorator', () => {
  class TestService {
    @Function({ id: 'test-function' })
    testMethod() {
      return 'test';
    }

    @Function({
      id: 'complex-function',
      name: 'Complex Function',
      concurrency: 5,
      retries: 3,
    })
    complexMethod() {
      return 'complex';
    }
  }

  it('should attach function metadata to the method', () => {
    const metadata: InngestFunctionConfig = Reflect.getMetadata(
      INNGEST_FUNCTION_METADATA,
      TestService.prototype,
      'testMethod',
    );

    expect(metadata).toBeDefined();
    expect(metadata.id).toBe('test-function');
  });

  it('should store complex configuration', () => {
    const metadata: InngestFunctionConfig = Reflect.getMetadata(
      INNGEST_FUNCTION_METADATA,
      TestService.prototype,
      'complexMethod',
    );

    expect(metadata).toBeDefined();
    expect(metadata.id).toBe('complex-function');
    expect(metadata.name).toBe('Complex Function');
    expect(metadata.concurrency).toBe(5);
    expect(metadata.retries).toBe(3);
  });

  it('should not affect method execution', () => {
    const service = new TestService();
    expect(service.testMethod()).toBe('test');
    expect(service.complexMethod()).toBe('complex');
  });
});
