import { ConfigService } from '@nestjs/config';
import { SequelizeModuleOptions } from '@nestjs/sequelize';

function isProduction(configService: ConfigService): boolean {
  return configService.get<string>('NODE_ENV') === 'production';
}

function shouldSynchronize(configService: ConfigService): boolean {
  const synchronize = configService.get<string>('DB_SYNCHRONIZE');
  if (synchronize) {
    return synchronize === 'true';
  }

  return !isProduction(configService);
}

function shouldRejectUnauthorized(configService: ConfigService): boolean {
  const rejectUnauthorized = configService.get<string>(
    'DB_SSL_REJECT_UNAUTHORIZED',
  );

  if (rejectUnauthorized) {
    return rejectUnauthorized === 'true';
  }

  // Neon Local uses a self-signed certificate. Verify TLS in production.
  return isProduction(configService);
}

export function createDatabaseOptions(
  configService: ConfigService,
): SequelizeModuleOptions {
  const sharedOptions: SequelizeModuleOptions = {
    dialect: 'postgres',
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: shouldRejectUnauthorized(configService),
      },
    },
    autoLoadModels: true,
    synchronize: shouldSynchronize(configService),
    logging:
      configService.get<string>('NODE_ENV') === 'development'
        ? console.log
        : false,
  };

  const databaseUrl = configService.get<string>('DATABASE_URL');
  if (databaseUrl) {
    return {
      ...sharedOptions,
      uri: databaseUrl,
    };
  }

  return {
    ...sharedOptions,
    host: configService.get<string>('DB_HOST'),
    port: Number(configService.get<string>('DB_PORT') ?? 5432),
    username: configService.get<string>('DB_USER'),
    password: configService.get<string>('DB_PASS'),
    database: configService.get<string>('DB_NAME'),
  };
}
