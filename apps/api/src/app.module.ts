import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { resolve } from 'node:path';
import { validateEnvironment } from './config/env.validation';
import { HealthModule } from './health/health.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: ['.env', '../../.env'],
      validate: validateEnvironment,
    }),
    ServeStaticModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const configuredPath = config.get<string>('WEB_DIST_PATH');
        const rootPath = configuredPath || resolve(__dirname, '..', '..', 'web', 'dist');

        return [
          {
            rootPath,
            exclude: ['/api/{*splat}'],
          },
        ];
      },
    }),
    PrismaModule,
    HealthModule,
  ],
})
export class AppModule {}
