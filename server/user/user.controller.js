const httpStatus = require('http-status');
const userService = require('./user.service');

exports.register = async (req, res) => {
  const user = await userService.register(req.body);
  res.status(httpStatus.CREATED).json({ user, message: 'User created successfully' });
};

exports.login = async (req, res) => {
  const payload = await userService.login(req.body);
  res.status(httpStatus.OK).json({ payload, message: 'Successfully logged in' });
};

exports.logout = async (_req, res) => {
  const result = await userService.logout();
  res.status(httpStatus.OK).json(result);
};

exports.loadUser = async (req, res) => {
  const user = await userService.getProfile(req.user.user_id);
  res.status(httpStatus.OK).json({ user, message: 'User loaded' });
};

exports.getUsers = async (req, res) => {
  const result = await userService.getUsers(req.query);
  res.status(httpStatus.OK).json({ ...result, message: 'Users fetched successfully' });
};

exports.getUser = async (req, res) => {
  const user = await userService.getUserById(req.params.userID, req.user);
  res.status(httpStatus.OK).json({ user, message: 'User fetched successfully' });
};

exports.updateUser = async (req, res) => {
  const user = await userService.updateUser(req.params.userID, req.body, req.user);
  res.status(httpStatus.OK).json({ user, message: 'User updated successfully' });
};

exports.deleteUser = async (req, res) => {
  const user = await userService.deleteUser(req.params.userID, req.user);
  res.status(httpStatus.OK).json({ user, message: 'User deleted successfully' });
};
