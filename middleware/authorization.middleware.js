const httpStatus = require('http-status');
const APIError = require('../server/helpers/APIError');

exports.restrictContentHeadersTo =
  (allowedContentHeaderTypes = ['application/json']) =>
  (req, res, next) => {
    const reqContentHeader = req.header('Content-Type');

    if (!reqContentHeader) {
      return next(
        new APIError(
          'No Content-Type header found in request.',
          httpStatus.UNSUPPORTED_MEDIA_TYPE,
          true
        )
      );
    }

    const isAllowed = allowedContentHeaderTypes.some(allowedHeaderType =>
      reqContentHeader.includes(allowedHeaderType)
    );

    if (!isAllowed) {
      return next(
        new APIError(
          `This endpoint only accepts Content-Type: ${allowedContentHeaderTypes.join(', ')}`,
          httpStatus.UNSUPPORTED_MEDIA_TYPE,
          true
        )
      );
    }

    return next();
  };

exports.authorizeRoles =
  (...userTypes) =>
  (req, res, next) => {
    if (!req.user || !userTypes.includes(req.user.userType)) {
      return next(new APIError('Forbidden', httpStatus.FORBIDDEN, true));
    }
    return next();
  };
