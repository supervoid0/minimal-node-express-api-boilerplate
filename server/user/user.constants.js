const { USER_TYPES } = require('@applicationSchema/schemas');

exports.USER_TYPES = USER_TYPES;
exports.ADMIN_USER_TYPES = [USER_TYPES.ADMIN, USER_TYPES.SUPERUSER];
