import { HTTP_STATUS, MESSAGES } from "../constants/index.js";
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || err.status || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const isProduction = process.env.NODE_ENV === "production";

  const message =
    statusCode === HTTP_STATUS.INTERNAL_SERVER_ERROR && isProduction
      ? MESSAGES.COMMON.SERVER_ERROR
      : err.message || MESSAGES.COMMON.INTERNAL_ERROR;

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
