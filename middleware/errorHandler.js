const httpStatus = require('http-status');
const { ValidationError } = require('express-validation');
const APIError = require('../server/helpers/APIError');
const config = require('../config/config');
const logger = require('../utils/logger');

const notFound = (req, res, next) => {
  next(new APIError(`Route not found: ${req.method} ${req.originalUrl}`, httpStatus.NOT_FOUND, true));
};

const errorConverter = (err, req, res, next) => {
  if (err instanceof ValidationError) {
    const message = err.details.body?.[0]?.message || err.details.query?.[0]?.message || err.message;
    return next(new APIError(message, httpStatus.BAD_REQUEST, true, err.details));
  }

  if (!(err instanceof APIError)) {
    const status = err.status || err.statusCode || httpStatus.INTERNAL_SERVER_ERROR;
    const message = err.message || httpStatus[status];
    return next(new APIError(message, status, false));
  }

  return next(err);
};

const errorHandler = (err, req, res, next) => {
  const status = err.status || httpStatus.INTERNAL_SERVER_ERROR;
  const response = {
    status: 'error',
    message: err.isPublic ? err.message : httpStatus[status],
    ...(Object.keys(err.payload || {}).length && { payload: err.payload })
  };

  if (!config.isProduction) {
    response.stack = err.stack;
  }

  if (status >= httpStatus.INTERNAL_SERVER_ERROR) {
    logger.error({ err, req: { method: req.method, url: req.originalUrl } }, err.message);
  }

  res.status(status).json(response);
};

module.exports = {
  notFound,
  errorConverter,
  errorHandler
};
