const { initMongo, disconnectMongo } = require('@applicationSchema/schemas');
const config = require('./config/config');
const app = require('./config/express');
const logger = require('./utils/logger');

let server;

async function start() {
  await initMongo(config.mongo.uri);

  server = app.listen(config.port, () => {
    logger.info({ port: config.port, env: config.env }, 'Server started');
  });
}

async function shutdown(signal) {
  logger.info({ signal }, 'Shutdown signal received');

  if (!server) {
    process.exit(0);
    return;
  }

  server.close(async () => {
    try {
      await disconnectMongo();
      logger.info('Database connection closed');
      logger.info('Graceful shutdown complete');
      process.exit(0);
    } catch (err) {
      logger.error({ err }, 'Error during shutdown');
      process.exit(1);
    }
  });

  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('unhandledRejection', reason => {
  logger.error({ reason }, 'Unhandled promise rejection');
});

process.on('uncaughtException', err => {
  logger.fatal({ err }, 'Uncaught exception');
  shutdown('uncaughtException');
});

start().catch(err => {
  logger.fatal({ err }, 'Failed to start server');
  process.exit(1);
});
