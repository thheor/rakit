import * as z from "zod";
import "dotenv/config";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]),
  PORT: z.coerce.number().min(1000).default(3000),
  BASE_URL: z.string().min(1),
  API_KEY: z.string().min(1),
  DATABASE_URL: z.string().min(1),
  CORS_ORIGIN: z.string().min(1),
  BETTER_AUTH_PATH: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().length(32),
});

type Env = z.infer<typeof envSchema>;

const ENV: Env = envSchema.parse(process.env);

export default ENV;
