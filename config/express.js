const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const methodOverride = require('method-override');
const rateLimit = require('express-rate-limit');
const pinoHttp = require('pino-http');
const path = require('path');
const mongoose = require('mongoose');

const config = require('./config');
const routes = require('../index.route');
const logger = require('../utils/logger');
const { sendError } = require('../utils/response');
const { register: metricsRegister } = require('../utils/metrics');
const requestId = require('../middleware/requestId');
const { notFound, errorConverter, errorHandler } = require('../middleware/errorHandler');

const app = express();

if (config.trustProxy) {
  app.set('trust proxy', 1);
}

app.disable('x-powered-by');

app.use(requestId);

app.use(
  pinoHttp({
    logger,
    genReqId: req => req.id,
    autoLogging: {
      ignore: req => ['/health', '/ready', '/metrics'].includes(req.url)
    }
  })
);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

app.use(
  cors({
    origin: config.corsOrigins.includes('*') ? true : config.corsOrigins,
    credentials: true,
    exposedHeaders: ['X-Request-Id']
  })
);

app.use(compression());
app.use(cookieParser());
app.use(methodOverride());
app.use(express.json({ limit: config.bodyLimit }));
app.use(express.urlencoded({ extended: true, limit: config.bodyLimit }));

app.use(
  rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) =>
      sendError(res, {
        status: 429,
        message: 'Too many requests, please try again later',
        code: 'RATE_LIMIT_EXCEEDED'
      })
  })
);

app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

app.get('/ready', async (_req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ status: 'error', message: 'Database not ready' });
    }

    await mongoose.connection.db.admin().ping();
    return res.status(200).json({ status: 'ok', database: 'connected' });
  } catch (error) {
    logger.error({ err: error }, 'Readiness check failed');
    return res.status(503).json({ status: 'error', message: 'Database not ready' });
  }
});

if (config.metricsEnabled) {
  app.get('/metrics', async (_req, res) => {
    res.set('Content-Type', metricsRegister.contentType);
    res.end(await metricsRegister.metrics());
  });
}

app.use('/site', routes);

app.use(notFound);
app.use(errorConverter);
app.use(errorHandler);

module.exports = app;
