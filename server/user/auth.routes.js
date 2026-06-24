const express = require('express');
const { validate } = require('express-validation');
const rateLimit = require('express-rate-limit');
const config = require('../../config/config');
const asyncHandler = require('../../middleware/asyncHandler');
const { restrictContentHeadersTo } = require('../../middleware/authorization.middleware');
const userController = require('./user.controller');
const userValidation = require('./user.validation');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: config.authRateLimit.windowMs,
  max: config.authRateLimit.max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: 'error', message: 'Too many authentication attempts, please try again later' }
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
