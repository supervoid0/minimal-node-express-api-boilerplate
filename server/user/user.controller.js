const httpStatus = require('http-status');
const userService = require('./user.service');
const { sendSuccess, sendPaginated } = require('../../utils/response');

exports.register = async (req, res) => {
  const user = await userService.register(req.body);
  sendSuccess(res, {
    status: httpStatus.CREATED,
    message: 'User created successfully',
    data: { user }
  });
};

exports.login = async (req, res) => {
  const { user, token } = await userService.login(req.body);
  sendSuccess(res, {
    message: 'Successfully logged in',
    data: { user, token }
  });
};

exports.logout = async (_req, res) => {
  const result = await userService.logout();
  sendSuccess(res, { message: result.message, data: null });
};

exports.loadUser = async (req, res) => {
  const user = await userService.getProfile(req.user.user_id);
  sendSuccess(res, { message: 'User loaded', data: { user } });
};

exports.getUsers = async (req, res) => {
  const { users, meta } = await userService.getUsers(req.query);
  sendPaginated(res, {
    message: 'Users fetched successfully',
    data: users,
    meta
  });
};

exports.getUser = async (req, res) => {
  const user = await userService.getUserById(req.params.userID, req.user);
  sendSuccess(res, { message: 'User fetched successfully', data: { user } });
};

exports.updateUser = async (req, res) => {
  const user = await userService.updateUser(req.params.userID, req.body, req.user);
  sendSuccess(res, { message: 'User updated successfully', data: { user } });
};

exports.deleteUser = async (req, res) => {
  const result = await userService.deleteUser(req.params.userID, req.user);
  sendSuccess(res, { message: 'User deleted successfully', data: result });
};
