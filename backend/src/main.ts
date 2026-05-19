import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableCors({
    origin: process.env.CORS_ORIGIN || true,
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: false }),
  );

  const config = new DocumentBuilder()
    .setTitle('Cyber E-commerce API')
    .setDescription(
      `## Cyber — client & admin REST API (NestJS + SQLite)\n\n` +
      `**Demo accounts:**\n` +
      `- Client: \`client\` / \`client123\`\n` +
      `- Admin:  \`admin\`  / \`admin123\`\n\n` +
      `**Auth flow:**\n` +
      `1. POST \`/api/auth/login\` → get \`access\` + \`refresh\` tokens\n` +
      `2. Click **Authorize** button above and paste the \`access\` token\n` +
      `3. Refresh: POST \`/api/auth/refresh\` with \`refresh\` token\n\n` +
      `**2FA flow (optional):**\n` +
      `1. Authenticated: POST \`/api/auth/2fa/setup\` → get OTP URL\n` +
      `2. Scan QR with Google Authenticator\n` +
      `3. POST \`/api/auth/2fa/enable\` with 6-digit code\n` +
      `4. Next login will return \`requires_2fa: true\`\n` +
      `5. POST \`/api/auth/2fa/verify\` with username + code`,
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });

  const port = Number(process.env.PORT) || 3000;
  await app.listen(port);
  console.log(`\n🚀  API:     http://localhost:${port}/api`);
  console.log(`📖  Swagger: http://localhost:${port}/api/docs`);
  console.log(`\n👤  Demo login: client / client123`);
  console.log(`🔑  Admin login: admin / admin123\n`);
}
bootstrap();
