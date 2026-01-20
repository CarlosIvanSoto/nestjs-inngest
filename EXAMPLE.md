# Ejemplo Completo - NestJS + Inngest

Este ejemplo muestra cómo usar `nestjs-inngest` en una aplicación real.

## Estructura del Proyecto

```
src/
├── app.module.ts           # Módulo principal
├── main.ts                 # Bootstrap con Fastify
├── user/
│   ├── user.module.ts      # Módulo de usuarios
│   ├── user.service.ts     # Servicio con funciones de Inngest
│   └── user.controller.ts  # Controlador REST
└── email/
    ├── email.module.ts     # Módulo de email
    └── email.service.ts    # Servicio de email
```

## Código Completo

### 1. Configuración del Módulo Principal

```typescript
// src/app.module.ts
import { Module, Logger } from '@nestjs/common';
import { InngestModule } from 'nestjs-inngest';
import { Inngest } from 'inngest';
import { UserModule } from './user/user.module';
import { EmailModule } from './email/email.module';

@Module({
  imports: [
    // Configurar Inngest globalmente
    InngestModule.forRoot({
      inngest: new Inngest({ 
        id: 'my-app',
        // En producción, usa variables de entorno
        eventKey: process.env.INNGEST_EVENT_KEY,
      }),
    }),
    UserModule,
    EmailModule,
  ],
  providers: [Logger],
})
export class AppModule {}
```

### 2. Bootstrap con Fastify

```typescript
// src/main.ts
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
  // Las funciones se descubren automáticamente
  await app.register(inngestFastify, {
    client: inngestService.getClient(),
    functions: inngestService.getFunctions(),
  });

  await app.listen(3000, '0.0.0.0');
  console.log('🚀 Application is running on: http://localhost:3000');
  console.log('📨 Inngest endpoint: http://localhost:3000/api/inngest');
}

bootstrap();
```

### 3. Servicio de Email

```typescript
// src/email/email.service.ts
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  async sendWelcomeEmail(email: string, name: string) {
    // Aquí iría la lógica real de envío de email
    this.logger.log(`Sending welcome email to ${email}`);
    
    // Simular envío
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    this.logger.log(`Welcome email sent to ${email}`);
    return { success: true };
  }

  async sendPasswordReset(email: string, token: string) {
    this.logger.log(`Sending password reset to ${email}`);
    await new Promise(resolve => setTimeout(resolve, 1000));
    this.logger.log(`Password reset sent to ${email}`);
    return { success: true };
  }
}
```

```typescript
// src/email/email.module.ts
import { Module } from '@nestjs/common';
import { EmailService } from './email.service';

@Module({
  providers: [EmailService],
  exports: [EmailService],
})
export class EmailModule {}
```

### 4. Servicio de Usuarios con Funciones de Inngest

```typescript
// src/user/user.service.ts
import { Injectable, Logger, Inject } from '@nestjs/common';
import { Function, Trigger, InngestContext, INNGEST_CLIENT } from 'nestjs-inngest';
import { Inngest } from 'inngest';
import { EmailService } from '../email/email.service';

// Definir tipos de eventos
type UserCreatedEvent = {
  name: 'user/created';
  data: {
    userId: string;
    email: string;
    name: string;
  };
};

type PasswordResetEvent = {
  name: 'user/password.reset.requested';
  data: {
    userId: string;
    email: string;
    token: string;
  };
};

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(
    private readonly emailService: EmailService,
    @Inject(INNGEST_CLIENT) private readonly inngest: Inngest,
  ) {}

  // ============================================
  // Funciones de Inngest con Decoradores
  // ============================================

  /**
   * Envía email de bienvenida cuando se crea un usuario
   * Se ejecuta automáticamente cuando se dispara el evento 'user/created'
   */
  @Function({ 
    id: 'send-welcome-email',
    name: 'Send Welcome Email',
    retries: 3, // Reintentar hasta 3 veces si falla
  })
  @Trigger({ event: 'user/created' })
  async sendWelcomeEmail(ctx: InngestContext<UserCreatedEvent>) {
    this.logger.log(`Processing welcome email for user ${ctx.event.data.userId}`);

    // Los steps permiten reintentos granulares
    const result = await ctx.step.run('send-email', async () => {
      return await this.emailService.sendWelcomeEmail(
        ctx.event.data.email,
        ctx.event.data.name,
      );
    });

    // Puedes tener múltiples steps
    await ctx.step.run('log-completion', async () => {
      this.logger.log(`Welcome email completed for ${ctx.event.data.email}`);
    });

    return result;
  }

  /**
   * Procesa solicitudes de reset de contraseña
   */
  @Function({ 
    id: 'process-password-reset',
    name: 'Process Password Reset',
    retries: 2,
  })
  @Trigger({ event: 'user/password.reset.requested' })
  async processPasswordReset(ctx: InngestContext<PasswordResetEvent>) {
    this.logger.log(`Processing password reset for ${ctx.event.data.email}`);

    await ctx.step.run('send-reset-email', async () => {
      return await this.emailService.sendPasswordReset(
        ctx.event.data.email,
        ctx.event.data.token,
      );
    });

    await ctx.step.sleep('wait-before-cleanup', '1h');

    await ctx.step.run('cleanup-token', async () => {
      this.logger.log(`Cleaning up reset token for ${ctx.event.data.userId}`);
      // Aquí limpiarías el token de la base de datos
    });
  }

  /**
   * Función programada que se ejecuta diariamente
   */
  @Function({ id: 'daily-user-report' })
  @Trigger({ cron: '0 9 * * *' }) // Todos los días a las 9 AM
  async generateDailyReport(ctx: InngestContext) {
    this.logger.log('Generating daily user report');

    await ctx.step.run('generate-report', async () => {
      // Generar reporte
      this.logger.log('Report generated');
    });
  }

  /**
   * Función con múltiples triggers
   */
  @Function({ id: 'sync-user-data' })
  @Trigger({ event: 'user/updated' })
  @Trigger({ cron: '0 */6 * * *' }) // Cada 6 horas
  async syncUserData(ctx: InngestContext) {
    this.logger.log('Syncing user data');

    await ctx.step.run('sync', async () => {
      // Sincronizar datos
      this.logger.log('Data synced');
    });
  }

  // ============================================
  // Métodos REST normales
  // ============================================

  async createUser(email: string, name: string) {
    // Simular creación de usuario
    const userId = `user_${Date.now()}`;
    
    this.logger.log(`Creating user: ${email}`);

    // Disparar evento de Inngest
    // Esto ejecutará automáticamente la función sendWelcomeEmail
    await this.inngest.send({
      name: 'user/created',
      data: { userId, email, name },
    });

    return { userId, email, name };
  }

  async requestPasswordReset(email: string) {
    const userId = `user_${Date.now()}`;
    const token = `reset_${Math.random().toString(36).substring(7)}`;

    this.logger.log(`Password reset requested for: ${email}`);

    // Disparar evento
    await this.inngest.send({
      name: 'user/password.reset.requested',
      data: { userId, email, token },
    });

    return { message: 'Password reset email sent' };
  }
}
```

```typescript
// src/user/user.module.ts
import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { EmailModule } from '../email/email.module';

@Module({
  imports: [EmailModule],
  controllers: [UserController],
  providers: [UserService],
})
export class UserModule {}
```

### 5. Controlador REST

```typescript
// src/user/user.controller.ts
import { Controller, Post, Body } from '@nestjs/common';
import { UserService } from './user.service';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  async createUser(@Body() body: { email: string; name: string }) {
    return this.userService.createUser(body.email, body.name);
  }

  @Post('password-reset')
  async requestPasswordReset(@Body() body: { email: string }) {
    return this.userService.requestPasswordReset(body.email);
  }
}
```

## Cómo Funciona

1. **Configuración**: `InngestModule.forRoot()` en `app.module.ts` configura el cliente de Inngest globalmente

2. **Definición de Funciones**: Los decoradores `@Function` y `@Trigger` en `user.service.ts` marcan los métodos como funciones de Inngest

3. **Descubrimiento Automático**: Al iniciar la aplicación, `InngestExplorer` escanea todos los servicios y encuentra los métodos decorados

4. **Registro**: Las funciones se registran automáticamente con el cliente de Inngest

5. **Serving**: En `main.ts`, `InngestService` proporciona las funciones al plugin de Fastify

6. **Ejecución**: Cuando disparas un evento (ej. `inngest.send({ name: 'user/created', ... })`), Inngest ejecuta automáticamente las funciones correspondientes

## Ventajas vs Enfoque Manual

### Enfoque Manual (del ejemplo oficial)
```typescript
// ❌ Tienes que crear funciones manualmente
const sendWelcomeEmail = inngest.createFunction(
  { id: 'send-welcome-email' },
  { event: 'user.created' },
  async ({ event, step }) => {
    // ❌ No tienes acceso a servicios de NestJS
    // ❌ Tienes que pasar dependencias manualmente
  }
);

// ❌ Tienes que registrar manualmente
const functions = [sendWelcomeEmail, ...];
```

### Con nestjs-inngest
```typescript
// ✅ Decoradores simples
@Function({ id: 'send-welcome-email' })
@Trigger({ event: 'user.created' })
async sendWelcomeEmail(ctx: InngestContext) {
  // ✅ Acceso completo a servicios inyectados
  await this.emailService.send(...);
}

// ✅ Registro automático - no necesitas hacer nada
```

## Probar la Aplicación

1. **Instalar dependencias**:
```bash
npm install
```

2. **Iniciar Inngest Dev Server**:
```bash
npx inngest-cli@latest dev
```

3. **Iniciar la aplicación**:
```bash
npm run start:dev
```

4. **Crear un usuario** (dispara el evento):
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"Test User"}'
```

5. **Ver la ejecución** en Inngest Dev UI:
```
http://localhost:8288
```

## Resultado

Verás en los logs:
1. Usuario creado
2. Evento enviado a Inngest
3. Función `send-welcome-email` ejecutada automáticamente
4. Email "enviado" (simulado)

¡Todo sin configuración manual de funciones ni paso de dependencias!
