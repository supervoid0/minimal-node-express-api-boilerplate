const express = require('express');
const { validate } = require('express-validation');
const rateLimit = require('express-rate-limit');
const config = require('../../config/config');
const asyncHandler = require('../../middleware/asyncHandler');
const { sendError } = require('../../utils/response');
const { restrictContentHeadersTo } = require('../../middleware/authorization.middleware');
const userController = require('./user.controller');
const userValidation = require('./user.validation');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: config.authRateLimit.windowMs,
  max: config.authRateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) =>
    sendError(res, {
      status: 429,
      message: 'Too many authentication attempts, please try again later',
      code: 'AUTH_RATE_LIMIT_EXCEEDED'
    })
});

router.post(
  '/user/login',
  authLimiter,
  restrictContentHeadersTo(['application/json']),
  validate(userValidation.login),
  asyncHandler(userController.login)
);

router.post(
  '/user/logout',
  restrictContentHeadersTo(['application/json']),
  asyncHandler(userController.logout)
);

router.post(
  '/user/register',
  authLimiter,
  restrictContentHeadersTo(['application/json']),
  validate(userValidation.register),
  asyncHandler(userController.register)
);

module.exports = router;
