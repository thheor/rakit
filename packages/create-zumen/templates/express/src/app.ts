import express, { type Application } from "express";
import cors from "cors";
import { apiReference } from "@scalar/express-api-reference";
import specs from "./openapi.json" with { type: "json" };
import helmet from "helmet";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./utils/auth.ts";
import requestLogger from "./middlewares/requestLogger.ts";
import notFound from "./middlewares/notFound.ts";
import errorHandler from "./middlewares/errorHandler.ts";
import routes from "./routes/index.ts";
import ENV from "./config/config.ts";
import CONSTS from "./config/consts.ts";

const app: Application = express();

if (ENV.NODE_ENV === "development") {
  app.get(
    "/api/v1/docs",
    apiReference({
      spec: {
        content: specs,
      },
    }),
  );
}

if (ENV.NODE_ENV === "production") {
  app.use(helmet());
}

app.use(requestLogger);
app.use(
  cors({
    origin: ENV.NODE_ENV === "production" ? ENV.CORS_ORIGIN : true,
    credentials: true,
  }),
);
app.all(`/api/v1/auth/{*any}`, toNodeHandler(auth));

app.use(express.json());

app.use(`${CONSTS.API_V1}`, routes);

app.get("/", (req, res) => {
  res.send("Hello Express Starter Template");
});

app.use(notFound);

app.use(errorHandler);

export default app;
