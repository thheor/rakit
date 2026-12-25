import type { Request, Response, NextFunction } from "express";
import logger from "../utils/logger.ts";

const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = performance.now();
  res.on("finish", () => {
    logger.info(
      `[${res.statusCode}]: ${req.method} ${req.originalUrl} ${Math.round(performance.now() - start)}ms`,
      {
        ip: req.ip,
      },
    );
  });
  next();
};

export default requestLogger;
