const jwt = require('jsonwebtoken');
const httpStatus = require('http-status');
const config = require('../config/config');
const APIError = require('../server/helpers/APIError');

const authenticate = (req, res, next) => {
  const authHeader = req.header('Authorization');

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(
      new APIError('Authentication required', httpStatus.UNAUTHORIZED, true)
    );
  }

  const token = authHeader.replace('Bearer ', '');

  try {
    req.user = jwt.verify(token, config.jwtSecret);
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new APIError('Session expired', httpStatus.UNAUTHORIZED, true));
    }
    return next(new APIError('Invalid token', httpStatus.UNAUTHORIZED, true));
  }
};

module.exports = authenticate;
