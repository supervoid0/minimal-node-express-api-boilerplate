const { Joi } = require('express-validation');

const objectIdPattern = /^[a-zA-Z0-9_-]+$/;

exports.register = {
  body: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).max(128).required(),
    name: Joi.string().max(120).optional()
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
    role: Joi.string().valid('user', 'admin').optional()
  })
};

exports.userIdParam = {
  params: Joi.object({
    userID: Joi.string().pattern(objectIdPattern).required()
  })
};

exports.updateUser = {
  params: Joi.object({
    userID: Joi.string().pattern(objectIdPattern).required()
  }),
  body: Joi.object({
    name: Joi.string().max(120).optional(),
    email: Joi.string().email().optional(),
    role: Joi.string().valid('user', 'admin').optional()
  }).min(1)
};
