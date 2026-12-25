import type { Request, Response, NextFunction } from "express";
import logger from "../utils/logger.ts";
import ApiError from "../utils/error.ts";

const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      error: {
        message: err.message,
      },
    });
  }

  logger.error(err);
  res.status(500).json({ success: false, message: "Internal server error" });
};

export default errorHandler;
