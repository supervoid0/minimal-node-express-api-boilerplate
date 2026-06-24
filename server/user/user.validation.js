const { Joi } = require('express-validation');
const { USER_TYPES } = require('./user.constants');

const userIdPattern = /^U-[A-Z0-9]+$/;
const strongPasswordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])/;

const userTypeValues = Object.values(USER_TYPES);

exports.register = {
  body: Joi.object({
    firstName: Joi.string().min(1).max(50).required(),
    lastName: Joi.string().min(1).max(50).optional(),
    email: Joi.string().email().max(50).required(),
    password: Joi.string()
      .min(8)
      .max(128)
      .pattern(strongPasswordPattern)
      .required()
      .messages({
        'string.pattern.base':
          'Password must include uppercase, lowercase, number, and special character'
      }),
    userType: Joi.string()
      .valid(...userTypeValues)
      .default(USER_TYPES.STANDARD)
  })
};

exports.login = {
  body: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  })
};

exports.getUsers = {
  query: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    email: Joi.string().email().optional(),
    userType: Joi.string()
      .valid(...userTypeValues)
      .optional()
  })
};

exports.userIdParam = {
  params: Joi.object({
    userID: Joi.string().pattern(userIdPattern).required()
  })
};

exports.updateUser = {
  params: Joi.object({
    userID: Joi.string().pattern(userIdPattern).required()
  }),
  body: Joi.object({
    firstName: Joi.string().min(1).max(50).optional(),
    lastName: Joi.string().min(1).max(50).optional(),
    email: Joi.string().email().max(50).optional(),
    userType: Joi.string()
      .valid(...userTypeValues)
      .optional()
  }).min(1)
};
