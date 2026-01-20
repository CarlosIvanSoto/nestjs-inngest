# nestjs-inngest

A NestJS integration library for [Inngest](https://www.inngest.com/) that provides decorators and type-safe helpers for building event-driven workflows and background jobs.

[![npm version](https://badge.fury.io/js/nestjs-inngest.svg)](https://badge.fury.io/js/nestjs-inngest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Features

- 🎯 **Decorator-based API** - Use `@Function` and `@Trigger` decorators to define Inngest functions
- 🔧 **NestJS Integration** - Seamless integration with NestJS dependency injection
- 📝 **Type-safe** - Full TypeScript support with type helpers
- 🔄 **Multiple Triggers** - Support for event triggers, cron schedules, and conditional triggers
- ⚙️ **Flexible Configuration** - Support for both sync and async module configuration
- 🧪 **Well Tested** - Comprehensive test coverage

## Installation

```bash
npm install nestjs-inngest inngest
```

## Quick Start

### 1. Configure the Module

```typescript
import { Module } from '@nestjs/common';
import { InngestModule } from 'nestjs-inngest';
import { Inngest } from 'inngest';

@Module({
  imports: [
    InngestModule.forRoot({
      inngest: new Inngest({ id: 'my-app' }),
    }),
  ],
})
export class AppModule {}
```

### 2. Create an Inngest Function

```typescript
import { Injectable } from '@nestjs/common';
import { Function, Trigger, InngestContext } from 'nestjs-inngest';

@Injectable()
export class UserService {
  @Function({ id: 'send-welcome-email' })
  @Trigger({ event: 'user.created' })
  async sendWelcomeEmail(ctx: InngestContext<{ name: 'user.created'; data: { email: string } }>) {
    await ctx.step.run('send-email', async () => {
      // Send welcome email
      console.log(`Sending welcome email to ${ctx.event.data.email}`);
    });
  }
}
```

### 3. Serve Inngest Functions

#### With Fastify

```typescript
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { fastifyPlugin as inngestFastify } from 'inngest/fastify';
import { InngestService } from 'nestjs-inngest';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
  );

  // Get Inngest service
  const inngestService = app.get(InngestService);

  // Register Inngest endpoint
  // Functions are automatically discovered via decorators
  await app.register(inngestFastify, {
    client: inngestService.getClient(),
    functions: inngestService.getFunctions(),
  });

  await app.listen(3000);
}

bootstrap();
```

#### With Express

```typescript
import { NestFactory } from '@nestjs/core';
import { serve } from 'inngest/express';
import { InngestService } from 'nestjs-inngest';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const inngestService = app.get(InngestService);

  app.use('/api/inngest', serve({
    client: inngestService.getClient(),
    functions: inngestService.getFunctions(),
  }));

  await app.listen(3000);
}

bootstrap();
```

### 4. Trigger Events

```typescript
import { Inject } from '@nestjs/common';
import { INNGEST_CLIENT } from 'nestjs-inngest';
import { Inngest } from 'inngest';

@Injectable()
export class AuthService {
  constructor(@Inject(INNGEST_CLIENT) private inngest: Inngest) {}

  async registerUser(email: string) {
    // ... user registration logic
    
    await this.inngest.send({
      name: 'user.created',
      data: { email },
    });
  }
}
```

## Configuration

### Synchronous Configuration

```typescript
InngestModule.forRoot({
  inngest: new Inngest({ id: 'my-app' }),
})
```

### Asynchronous Configuration

#### Using `useFactory`

```typescript
InngestModule.forRootAsync({
  imports: [ConfigModule],
  useFactory: (configService: ConfigService) => ({
    inngest: new Inngest({
      id: configService.get('INNGEST_APP_ID'),
      eventKey: configService.get('INNGEST_EVENT_KEY'),
    }),
  }),
  inject: [ConfigService],
})
```

#### Using `useClass`

```typescript
@Injectable()
class InngestConfigService implements InngestOptionsFactory {
  createInngestOptions(): InngestModuleOptions {
    return {
      inngest: new Inngest({ id: 'my-app' }),
    };
  }
}

InngestModule.forRootAsync({
  useClass: InngestConfigService,
})
```

## API Reference

### Decorators

#### `@Function(config: InngestFunctionConfig)`

Marks a method as an Inngest function.

**Configuration Options:**
- `id` (required): Unique identifier for the function
- `name`: Human-readable name
- `concurrency`: Concurrency limit
- `rateLimit`: Rate limiting configuration
- `throttle`: Throttle configuration
- `batchEvents`: Batch events configuration
- `debounce`: Debounce configuration
- `cancelOn`: Cancellation conditions
- `retries`: Number of retries

**Example:**

```typescript
@Function({
  id: 'process-payment',
  name: 'Process Payment',
  concurrency: 10,
  retries: 3,
})
```

#### `@Trigger(config: InngestTriggerConfig)`

Defines a trigger for an Inngest function. Can be used multiple times on the same method.

**Configuration Options:**
- `event`: Event name or pattern
- `cron`: Cron schedule expression
- `if`: Conditional expression

**Examples:**

```typescript
// Event trigger
@Trigger({ event: 'order.created' })

// Cron trigger
@Trigger({ cron: '0 9 * * *' })

// Conditional trigger
@Trigger({ event: 'user.updated', if: 'event.data.plan == "premium"' })

// Multiple triggers
@Trigger({ event: 'order.created' })
@Trigger({ event: 'order.updated' })
```

### Type Helpers

#### `InngestContext<TEvent>`

Type helper for typing the Inngest context parameter.

```typescript
type UserCreatedEvent = {
  name: 'user.created';
  data: { userId: string; email: string };
};

@Function({ id: 'handle-user' })
@Trigger({ event: 'user.created' })
async handleUser(ctx: InngestContext<UserCreatedEvent>) {
  const { userId, email } = ctx.event.data;
  // TypeScript knows the shape of event.data
}
```

## Examples

### Background Job with Steps

```typescript
@Injectable()
export class OrderService {
  @Function({ id: 'process-order' })
  @Trigger({ event: 'order.placed' })
  async processOrder(ctx: InngestContext) {
    const order = ctx.event.data;

    await ctx.step.run('validate-inventory', async () => {
      // Check inventory
    });

    await ctx.step.run('charge-payment', async () => {
      // Process payment
    });

    await ctx.step.run('send-confirmation', async () => {
      // Send confirmation email
    });
  }
}
```

### Scheduled Job (Cron)

```typescript
@Injectable()
export class ReportService {
  @Function({ id: 'daily-report' })
  @Trigger({ cron: '0 9 * * *' }) // Every day at 9 AM
  async generateDailyReport(ctx: InngestContext) {
    await ctx.step.run('generate-report', async () => {
      // Generate report
    });
  }
}
```

### Multiple Triggers

```typescript
@Injectable()
export class SyncService {
  @Function({ id: 'sync-data' })
  @Trigger({ event: 'data.changed' })
  @Trigger({ cron: '0 * * * *' }) // Also run hourly
  async syncData(ctx: InngestContext) {
    await ctx.step.run('sync', async () => {
      // Sync data
    });
  }
}
```

### With Concurrency Control

```typescript
@Injectable()
export class EmailService {
  @Function({
    id: 'send-email',
    concurrency: 5, // Max 5 concurrent executions
  })
  @Trigger({ event: 'email.send' })
  async sendEmail(ctx: InngestContext) {
    // Send email
  }
}
```

## Development

### Install Dependencies

```bash
npm install
```

### Run Tests

```bash
# All tests
npm test

# Unit tests only
npm run test:unit

# Integration tests
npm run test:integration

# With coverage
npm run test:cov
```

### Build

```bash
npm run build
```

### Lint

```bash
npm run lint
npm run lint:fix
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT

## Links

- [Inngest Documentation](https://www.inngest.com/docs)
- [NestJS Documentation](https://docs.nestjs.com/)
- [GitHub Repository](https://github.com/yourusername/nestjs-inngest)
