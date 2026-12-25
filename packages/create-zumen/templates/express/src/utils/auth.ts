import { betterAuth } from "better-auth";
import { openAPI } from "better-auth/plugins";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "../database/db.ts";
import ENV from "../config/config.ts";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
  }),
  baseURL: ENV.BASE_URL,
  basePath: ENV.BETTER_AUTH_PATH,
  emailAndPassword: {
    enabled: true,
  },
  advanced: {
    disableOriginCheck: ENV.NODE_ENV !== "production",
  },
  plugins: [openAPI()],
});
