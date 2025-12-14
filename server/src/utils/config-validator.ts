import { cleanEnv, str, num, url } from 'envalid';
import * as Sentry from '@sentry/node';


export function validateConfig() {
  let env;
  try {
    env = cleanEnv(process.env, {
      // Server
      PORT: num({ default: 4000 }),
      NODE_ENV: str({ choices: ['development', 'production', 'test'] }),
      HOST: url(),

      // Database
      DB_URI: str(),
      DB_NAME: str(),

      // JWT
      JWT_ACCESS_SECRET: str({ minLength: 32 }),
      JWT_REFRESH_SECRET: str({ minLength: 32 }),
      JWT_ACCESS_EXPIRES: num({ min: 1 }),
      JWT_REFRESH_EXPIRES: num({ min: 1 }),

      // Rate Limiting
      RATE_LIMIT_WINDOW_MS: num({ min: 1000 }),
      RATE_LIMIT_MAX: num({ min: 1 }),
      SOCKET_RATE_LIMIT_MAX: num({ min: 1 }),

      // Push Notifications
      EXPO_ACCESS_TOKEN: str(),

      // Security
      BCRYPT_ROUNDS: num({ min: 10, max: 14 }),

      // Sentry
      SENTRY_DSN: str(), // <- add this in your .env
    });
  } catch (error) {
    const msg = typeof error === 'object' && error !== null && 'message' in error ? (error as any).message : String(error);
    console.error('❌ Invalid environment configuration:', msg);
    process.exit(1);
  }

  // Initialize Sentry only if DSN is present
  if (env.SENTRY_DSN) {
    Sentry.init({
      dsn: env.SENTRY_DSN,
      environment: env.NODE_ENV,
      tracesSampleRate: 1.0,
    });
  } else {
    console.warn('⚠️ Sentry DSN not set. Error tracking is disabled.');
  }

  return env;
}

// Export singleton config
export const config = validateConfig();
