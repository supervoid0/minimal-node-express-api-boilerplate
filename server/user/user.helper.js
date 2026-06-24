const { User } = require('@applicationSchema/schemas');

const DEFAULT_PROJECTION = {
  createdAt: 0,
  updatedAt: 0,
  loginAttemptsResetDate: 0,
  failedLoginAttempts: 0,
  passwordExpirationDate: 0,
  sessions: 0,
  _id: 0,
  __v: 0
};

exports.getUser = async query => User.findOne(query, DEFAULT_PROJECTION).lean();

exports.getUsers = async (query, pagination) => {
  const [users, total] = await Promise.all([
    User.find(query, DEFAULT_PROJECTION)
      .skip(pagination.page * pagination.limit)
      .limit(pagination.limit)
      .lean(),
    User.countDocuments(query)
  ]);

  return { users, total };
};

exports.updateUser = async (filter, update) =>
  User.findOneAndUpdate(filter, update, { new: true });

exports.createUser = async data => User.create(data);

exports.deleteUser = async query => User.deleteOne(query);

exports.findByCredentials = async (email, password) => User.findByCredentials(email, password);
