import { HTTP_STATUS, MESSAGES } from "../constants/index.js";

const errorHandler = (err, req, res, next) => {
  let statusCode =
    err.statusCode || err.status || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  let message = err.message || MESSAGES.COMMON.INTERNAL_ERROR;

  if (err.name === "CastError") {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    statusCode = HTTP_STATUS.CONFLICT;
    message = `Duplicate value for ${field}. Please use a different value.`;
  }

  if (err.name === "ValidationError") {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }

  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = HTTP_STATUS.UNAUTHORIZED;
    message = MESSAGES.COMMON.SESSION_EXPIRED;
  }

  const isProduction = process.env.NODE_ENV === "production";

  if (statusCode === HTTP_STATUS.INTERNAL_SERVER_ERROR && isProduction) {
    message = MESSAGES.COMMON.SERVER_ERROR;
  }

  console.error(
    `[Error] ${req.method} ${req.originalUrl} - ${err.stack || err.message}`,
  );

  return res.status(statusCode).json({
    success: false,
    message,
    ...(req.rateLimit
      ? {
          attemptsLeft: req.rateLimit.remaining,
          attemptsMade: req.rateLimit.current,
          maxAttempts: req.rateLimit.limit,
        }
      : {}),
    ...(isProduction ? {} : { stack: err.stack }),
  });
};

export default errorHandler;
