import type { NextFunction, Request, Response } from "express";
import * as z from "zod";

type ValidationSource = keyof Pick<
  Request,
  "body" | "query" | "params" | "headers"
>;

const validate = (schema: z.ZodType, source: ValidationSource = "body") => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source]);

    if (result.success) {
      req[source] = result.data;
      return next();
    }

    const message = result.error.issues
      .map((issue) => {
        const field = issue.path?.at(-1);
        return field ? `${String(field)}: ${issue.message}` : issue.message;
      })
      .join(", ");

    return res.status(400).json({
      message: message,
    });
  };
};

export default validate;
