const User = {
  findOne: jest.fn(),
  find: jest.fn(),
  create: jest.fn(),
  findOneAndUpdate: jest.fn(),
  deleteOne: jest.fn(),
  countDocuments: jest.fn(),
  findByCredentials: jest.fn()
};

module.exports = {
  initMongo: jest.fn().mockResolvedValue(undefined),
  disconnectMongo: jest.fn().mockResolvedValue(undefined),
  isConnected: jest.fn().mockReturnValue(false),
  USER_TYPES: {
    ADMIN: 'U100',
    SUPERUSER: 'U200',
    STANDARD: 'U300',
    GUEST: 'U400'
  },
  USER_TYPE_VALUES: ['U100', 'U200', 'U300', 'U400'],
  User
};
