import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { randomUUID } from 'crypto';
import { AppModule } from './app.module';
import { MetricsService } from './common/metrics.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: false });
  app.enableShutdownHooks(['SIGTERM', 'SIGINT']);
  const expressApp: any = app.getHttpAdapter().getInstance();
  if (typeof expressApp?.set === 'function') expressApp.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS ?? 1));
  app.setGlobalPrefix('api/v1');
  app.enableCors({
    origin: (process.env.CORS_ORIGINS ?? 'http://localhost:3000').split(',').map((s) => s.trim()).filter(Boolean),
    credentials: true,
  });
  app.use(helmet());
  app.use(cookieParser());

  // Correlation IDs + structured request logs + metrics (no bodies/secrets logged).
  const metrics = app.get(MetricsService);
  app.use((req: any, res: any, next: any) => {
    const started = Date.now();
    const correlationId = String(req.headers['x-request-id'] ?? randomUUID());
    req.correlationId = correlationId;
    res.setHeader('x-request-id', correlationId);
    res.on('finish', () => {
      const routeKey = metrics.normalizeRouteKey(String(req.method ?? 'GET'), String(req.originalUrl ?? req.url ?? ''));
      metrics.recordRequest(routeKey, res.statusCode);
      // eslint-disable-next-line no-console
      console.log(JSON.stringify({
        level: res.statusCode >= 500 ? 'error' : 'info',
        ts: new Date().toISOString(), correlationId,
        method: req.method, path: routeKey, status: res.statusCode,
        durationMs: Date.now() - started,
      })); // routeKey is normalized/bounded (never raw attacker paths)
    });
    next();
  });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }));

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Bobby Smart Kids API')
    .setDescription('Educational platform API for Bobby Smart Kids (Arabic-first, RTL product with English support).')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  const swaggerEnabled = process.env.SWAGGER_ENABLED ? process.env.SWAGGER_ENABLED === 'true' : process.env.NODE_ENV !== 'production';
  if (swaggerEnabled) {
    SwaggerModule.setup('api/docs', app, document);
  }

  const port = Number(process.env.API_PORT ?? 4000);
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`Bobby API listening on http://localhost:${port}/api/v1${swaggerEnabled ? ' (Swagger: /api/docs)' : ' (Swagger disabled)'}`);
}
bootstrap();
