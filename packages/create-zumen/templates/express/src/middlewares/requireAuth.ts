import type { Request, Response, NextFunction } from "express";
import { auth } from "../utils/auth.ts";
import { fromNodeHeaders } from "better-auth/node";
import ApiError from "../utils/error.ts";

const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  if (!session) {
    throw new ApiError(401, "unauthenticated");
  }

  res.locals.user = session.user;
  res.locals.session = session.session;

  return next();
};

export default requireAuth;
