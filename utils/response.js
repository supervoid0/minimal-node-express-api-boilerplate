const sendSuccess = (res, { status = 200, message, data = null, meta }) => {
  const body = {
    success: true,
    message,
    data
  };

  if (meta) {
    body.meta = meta;
  }

  return res.status(status).json(body);
};

const sendPaginated = (res, { message, data, meta }) =>
  sendSuccess(res, { status: 200, message, data, meta });

const sendError = (res, { status, message, code, details }) => {
  const body = {
    success: false,
    error: {
      code: code || status,
      message
    }
  };

  if (details) {
    body.error.details = details;
  }

  return res.status(status).json(body);
};

module.exports = {
  sendSuccess,
  sendPaginated,
  sendError
};
