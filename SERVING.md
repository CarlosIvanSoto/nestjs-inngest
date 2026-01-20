# Servir Funciones de Inngest

## Con Fastify (Recomendado)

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

  // Obtener el servicio de Inngest
  const inngestService = app.get(InngestService);

  // Registrar el endpoint de Inngest
  // Las funciones ya están descubiertas automáticamente por los decoradores
  await app.register(inngestFastify, {
    client: inngestService.getClient(),
    functions: inngestService.getFunctions(),
  });

  await app.listen(3000);
}

bootstrap();
```

## Con Express

```typescript
import { NestFactory } from '@nestjs/core';
import { serve } from 'inngest/express';
import { InngestService } from 'nestjs-inngest';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Obtener el servicio de Inngest
  const inngestService = app.get(InngestService);

  // Registrar el endpoint de Inngest
  app.use('/api/inngest', serve({
    client: inngestService.getClient(),
    functions: inngestService.getFunctions(),
  }));

  await app.listen(3000);
}

bootstrap();
```

## Ejemplo Completo

### 1. Configurar el Módulo

```typescript
// app.module.ts
import { Module } from '@nestjs/common';
import { InngestModule } from 'nestjs-inngest';
import { Inngest } from 'inngest';
import { UserModule } from './user/user.module';

@Module({
  imports: [
    InngestModule.forRoot({
      inngest: new Inngest({ id: 'my-app' }),
    }),
    UserModule,
  ],
})
export class AppModule {}
```

### 2. Crear Funciones con Decoradores

```typescript
// user/user.service.ts
import { Injectable } from '@nestjs/common';
import { Function, Trigger, InngestContext } from 'nestjs-inngest';

@Injectable()
export class UserService {
  // Las dependencias se inyectan automáticamente por NestJS
  constructor(
    private readonly emailService: EmailService,
    private readonly logger: Logger,
  ) {}

  @Function({ id: 'send-welcome-email' })
  @Trigger({ event: 'user.created' })
  async sendWelcomeEmail(ctx: InngestContext<{ name: 'user.created'; data: { email: string } }>) {
    this.logger.log(`Sending welcome email to ${ctx.event.data.email}`);
    
    await ctx.step.run('send-email', async () => {
      // Usa las dependencias inyectadas
      await this.emailService.send({
        to: ctx.event.data.email,
        template: 'welcome',
      });
    });
  }

  @Function({ id: 'daily-report' })
  @Trigger({ cron: '0 9 * * *' })
  async generateDailyReport(ctx: InngestContext) {
    await ctx.step.run('generate-report', async () => {
      // Genera reporte usando servicios inyectados
      this.logger.log('Generating daily report');
    });
  }
}
```

### 3. Servir las Funciones

```typescript
// main.ts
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

  const inngestService = app.get(InngestService);

  // ¡NO necesitas inyectar dependencias manualmente!
  // Los decoradores ya tienen acceso a todas las dependencias de NestJS
  await app.register(inngestFastify, {
    client: inngestService.getClient(),
    functions: inngestService.getFunctions(),
  });

  await app.listen(3000);
}

bootstrap();
```

## Ventajas sobre el Enfoque Manual

1. **Inyección Automática**: No necesitas pasar dependencias manualmente
2. **Descubrimiento Automático**: Las funciones se descubren automáticamente
3. **Type-Safe**: Decoradores con tipos completos de TypeScript
4. **Modular**: Sigue el patrón de módulos de NestJS
5. **Limpio**: Menos código boilerplate

## Enviar Eventos

```typescript
import { Injectable, Inject } from '@nestjs/common';
import { INNGEST_CLIENT } from 'nestjs-inngest';
import { Inngest } from 'inngest';

@Injectable()
export class AuthService {
  constructor(@Inject(INNGEST_CLIENT) private inngest: Inngest) {}

  async registerUser(email: string) {
    // ... lógica de registro
    
    // Enviar evento que triggerea la función
    await this.inngest.send({
      name: 'user.created',
      data: { email },
    });
  }
}
```
