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
const { notFound, errorConverter, errorHandler } = require('../middleware/errorHandler');

const app = express();

if (config.trustProxy) {
  app.set('trust proxy', 1);
}

app.disable('x-powered-by');

app.use(
  pinoHttp({
    logger,
    autoLogging: {
      ignore: req => req.url === '/health' || req.url === '/ready'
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
    credentials: true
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
    message: { status: 'error', message: 'Too many requests, please try again later' }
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

app.use('/site', routes);

app.use(notFound);
app.use(errorConverter);
app.use(errorHandler);

module.exports = app;
