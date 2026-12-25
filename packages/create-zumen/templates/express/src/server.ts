import logger from "./utils/logger.ts";
import env from "./config/config.ts";
import app from "./app.ts";

process.on("unhandledRejection", (reason) => {
  logger.fatal("UHANDLED REJECTION: Shutting down gracefully...");
  logger.fatal(`Reason: ${reason}`);

  process.exit(1);
});

process.on("uncaughtException", (reason) => {
  logger.fatal("UNCAUGHT EXCEPTION: Shutting down gracefully...");
  logger.fatal(`Reason: ${reason}`);

  process.exit(1);
});

app.listen(env.PORT, () => {
  logger.info(`Server listening on localhost:${env.PORT}`);
});
