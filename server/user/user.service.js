const jwt = require('jsonwebtoken');
const httpStatus = require('http-status');
const config = require('../../config/config');
const APIError = require('../helpers/APIError');
const { parseQuery } = require('../helpers/common');
const { ADMIN_USER_TYPES } = require('./user.constants');
const userHelper = require('./user.helper');

const isAdmin = userType => ADMIN_USER_TYPES.includes(userType);

const sanitizeUser = user => {
  if (!user) {
    return null;
  }

  const safeUser = { ...user };
  delete safeUser.password;
  delete safeUser.__v;
  delete safeUser._id;
  return safeUser;
};

const createToken = user =>
  jwt.sign(
    {
      user_id: user.userID,
      email: user.email,
      userType: user.userType
    },
    config.jwtSecret,
    { expiresIn: config.jwtExpiration }
  );

exports.register = async payload => {
  const existingUser = await userHelper.getUser({ email: payload.email });
  if (existingUser) {
    throw new APIError('Email already registered', httpStatus.CONFLICT, true);
  }

  const user = await userHelper.createUser({
    firstName: payload.firstName,
    lastName: payload.lastName,
    email: payload.email,
    password: payload.password,
    ...(payload.userType && { userType: payload.userType })
  });

  return sanitizeUser(user.toJSON ? user.toJSON() : user);
};

exports.login = async ({ email, password }) => {
  try {
    const user = await userHelper.findByCredentials(email, password);
    const token = createToken(user);
    return { user: sanitizeUser(user), token };
  } catch (err) {
    throw new APIError(err.message, httpStatus.UNAUTHORIZED, true);
  }
};

exports.getProfile = async userID => {
  const user = await userHelper.getUser({ userID });
  if (!user) {
    throw new APIError('User not found', httpStatus.NOT_FOUND, true);
  }
  return sanitizeUser(user);
};

exports.getUsers = async query => {
  const { parsedQuery, pagination } = parseQuery(query);
  const { users, total } = await userHelper.getUsers(parsedQuery, pagination);

  return {
    users,
    meta: {
      page: pagination.page + 1,
      limit: pagination.limit,
      total,
      pages: Math.ceil(total / pagination.limit) || 1
    }
  };
};

exports.getUserById = async (userID, requester) => {
  if (!isAdmin(requester.userType) && requester.user_id !== userID) {
    throw new APIError('Forbidden', httpStatus.FORBIDDEN, true);
  }

  const user = await userHelper.getUser({ userID });
  if (!user) {
    throw new APIError('User not found', httpStatus.NOT_FOUND, true);
  }
  return sanitizeUser(user);
};

exports.updateUser = async (userID, payload, requester) => {
  if (!isAdmin(requester.userType) && requester.user_id !== userID) {
    throw new APIError('Forbidden', httpStatus.FORBIDDEN, true);
  }

  if (!isAdmin(requester.userType) && payload.userType) {
    throw new APIError('Cannot change user type', httpStatus.FORBIDDEN, true);
  }

  const user = await userHelper.updateUser({ userID }, payload);
  if (!user) {
    throw new APIError('User not found', httpStatus.NOT_FOUND, true);
  }

  return sanitizeUser(user.toJSON ? user.toJSON() : user);
};

exports.deleteUser = async (userID, requester) => {
  if (!isAdmin(requester.userType) && requester.user_id !== userID) {
    throw new APIError('Forbidden', httpStatus.FORBIDDEN, true);
  }

  const result = await userHelper.deleteUser({ userID });
  if (!result.deletedCount) {
    throw new APIError('User not found', httpStatus.NOT_FOUND, true);
  }

  return { userID };
};

exports.logout = () => ({
  message: 'Logged out successfully. Discard the token on the client.'
});
