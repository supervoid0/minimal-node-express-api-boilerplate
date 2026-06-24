const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const httpStatus = require('http-status');
const config = require('../../config/config');
const APIError = require('../helpers/APIError');
const userHelper = require('./user.helper');

const sanitizeUser = user => {
  if (!user) {
    return null;
  }

  const { password, __v, _id, ...safeUser } = user;
  return safeUser;
};

const createToken = user => {
  return jwt.sign(
    {
      user_id: user.userID,
      email: user.email,
      role: user.role
    },
    config.jwtSecret,
    { expiresIn: config.jwtExpiration }
  );
};

exports.register = async payload => {
  const existingUser = await userHelper.getUser({ email: payload.email });
  if (existingUser) {
    throw new APIError('Email already registered', httpStatus.CONFLICT, true);
  }

  const user = await userHelper.createUser(payload);
  return sanitizeUser(user.toJSON ? user.toJSON() : user);
};

exports.login = async ({ email, password }) => {
  const user = await userHelper.getUser({ email });

  const isValid = user && (await bcrypt.compare(password, user.password));
  if (!isValid) {
    throw new APIError('Invalid email or password', httpStatus.UNAUTHORIZED, true);
  }

  const token = createToken(user);
  return { user: sanitizeUser(user), token };
};

exports.getProfile = async userID => {
  const user = await userHelper.getUser({ userID });
  if (!user) {
    throw new APIError('User not found', httpStatus.NOT_FOUND, true);
  }
  return sanitizeUser(user);
};

exports.getUsers = async query => {
  const users = await userHelper.getUsers(query);
  return { users };
};

exports.getUserById = async (userID, requester) => {
  if (requester.role !== 'admin' && requester.user_id !== userID) {
    throw new APIError('Forbidden', httpStatus.FORBIDDEN, true);
  }

  const user = await userHelper.getUser({ userID });
  if (!user) {
    throw new APIError('User not found', httpStatus.NOT_FOUND, true);
  }
  return sanitizeUser(user);
};

exports.updateUser = async (userID, payload, requester) => {
  if (requester.role !== 'admin' && requester.user_id !== userID) {
    throw new APIError('Forbidden', httpStatus.FORBIDDEN, true);
  }

  if (requester.role !== 'admin' && payload.role) {
    throw new APIError('Cannot change role', httpStatus.FORBIDDEN, true);
  }

  const user = await userHelper.updateUser({ userID }, payload);
  if (!user) {
    throw new APIError('User not found', httpStatus.NOT_FOUND, true);
  }

  return sanitizeUser(user.toJSON ? user.toJSON() : user);
};

exports.deleteUser = async (userID, requester) => {
  if (requester.role !== 'admin' && requester.user_id !== userID) {
    throw new APIError('Forbidden', httpStatus.FORBIDDEN, true);
  }

  const result = await userHelper.deleteUser({ userID });
  if (!result.deletedCount) {
    throw new APIError('User not found', httpStatus.NOT_FOUND, true);
  }

  return { userID };
};

exports.logout = () => {
  return { message: 'Logged out successfully. Discard the token on the client.' };
};
