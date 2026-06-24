const express = require('express');
const { validate } = require('express-validation');
const asyncHandler = require('../../middleware/asyncHandler');
const { authorizeRoles } = require('../../middleware/authorization.middleware');
const { ADMIN_USER_TYPES } = require('./user.constants');
const userController = require('./user.controller');
const userValidation = require('./user.validation');

const router = express.Router();

router.get('/user-me', asyncHandler(userController.loadUser));

router.get(
  '/users',
  authorizeRoles(...ADMIN_USER_TYPES),
  validate(userValidation.getUsers),
  asyncHandler(userController.getUsers)
);

router.get(
  '/user/:userID',
  validate(userValidation.userIdParam),
  asyncHandler(userController.getUser)
);

router.put(
  '/user/:userID',
  validate(userValidation.updateUser),
  asyncHandler(userController.updateUser)
);

router.delete(
  '/user/:userID',
  validate(userValidation.userIdParam),
  asyncHandler(userController.deleteUser)
);

module.exports = router;
