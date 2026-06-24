const { initMongo } = require('@applicationSchema/schemas');
const config = require('./config/config');
const app = require('./config/express');
const logger = require('./utils/logger');

let server;

async function start() {
  await initMongo(config.mongo.host);

  server = app.listen(config.port, () => {
    logger.info({ port: config.port, env: config.env }, 'Server started');
  });
}

function shutdown(signal) {
  logger.info({ signal }, 'Shutdown signal received');

  if (!server) {
    process.exit(0);
  }

  server.close(() => {
    logger.info('Graceful shutdown complete');
    process.exit(0);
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
