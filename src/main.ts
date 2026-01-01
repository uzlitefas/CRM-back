import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { AppLogger } from './common/logger/app.logger';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  // 🔹 Global validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // 🔹 Global exception filter
  app.useGlobalFilters(new HttpExceptionFilter());

  // 🔹 Logger
  app.useLogger(['log', 'error', 'warn', 'debug', 'verbose']);
  const logger = new AppLogger();
  app.useLogger(logger);

  // 🔹 Cookie parser
  app.use(cookieParser());

  // 🔹 CORS (TO‘G‘RI VA BITTA)
  const allowedOrigins = [
    'http://localhost:5173',
    'https://crm-front-beige.vercel.app',
  ];

  app.enableCors({
    origin: (origin, callback) => {
      // Postman yoki server-to-server requestlar
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true, // 🍪 cookie uchun majburiy
  });

  const port = Number(process.env.PORT) || 3000;
  await app.listen(port);

  logger.log(`Server running at http://localhost:${port}`);
}

bootstrap();
