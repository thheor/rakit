import { Logger } from "tslog";
import env from "../config/config.ts";

const logger = new Logger({
  type: env.NODE_ENV === "development" ? "pretty" : "json",
  clock: () => {
    const now = new Date();

    return new Date(now.getTime() + 7 * 60 * 60 * 1000);
  },
});

export default logger;
