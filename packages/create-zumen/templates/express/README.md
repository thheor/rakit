# Starter Template for Express Application

A starter template for building Express 5 REST APIs with TypeScript.

## Tech Stack

- **Runtime:** Node.js, TypeScript 7, `tsx`
- **Framework:** Express 5
- **Database:** Neon PostgreSQL, Drizzle ORM, Drizzle Kit
- **Auth:** Better Auth
- **Validation:** Zod 4
- **Docs:** `@scalar/express-api-reference`
- **Middleware:** `helmet`, `cors`, `dotenv`, `tslog`
- **Package manager:** pnpm 12.15.0

## Prerequisites

- Node.js
- pnpm 12.15.0
- A Neon PostgreSQL database and connection string

## Installation

```bash
git clone https://github.com/thheor/express-starter-template.git
cd express-starter-template
pnpm install
```

## Environment Variables

Copy `.env.example` file, replace with your secret.

| Variable             | Rules                                          |
| -------------------- | ---------------------------------------------- |
| `NODE_ENV`           | `development`, `test`, or `production`         |
| `PORT`               | Number >= 1000, defaults to `3000`             |
| `BASE_URL`           | Non-empty string (Better Auth base URL)        |
| `API_KEY`            | Non-empty string                               |
| `DATABASE_URL`       | Non-empty PostgreSQL connection string         |
| `CORS_ORIGIN`        | Non-empty string, allowed origin in production |
| `BETTER_AUTH_PATH`   | Non-empty string, Better Auth base path        |
| `BETTER_AUTH_SECRET` | Exactly 32 characters                          |

## Database

Generate and apply the database schema (tables: `user`, `session`, `account`, `verification`):

```bash
# Generate a migration from the Drizzle schema
pnpm db:generate <migration_name>

# Apply migrations
pnpm db:migrate

# Or push the schema directly to the database
pnpm db:push
```

## Usage

Start the development server with auto-reload:

```bash
pnpm dev
```

The server runs at `http://localhost:3000` by default.

Build for production and run the compiled output:

```bash
pnpm build   # emits JavaScript into dist/ using tsconfig.build.json
pnpm start   # runs node ./dist/server.js
```

In production, Helmet is enabled, CORS only allows `CORS_ORIGIN`, and the API docs route is not registered.

## Project Structure

```text
src/
├── app.ts                  # Express app, middleware, route mounting, docs
├── server.ts               # HTTP server entry point and process handlers
├── config/
│   ├── config.ts           # Zod environment validation
│   └── consts.ts           # Shared constants (API_V1)
├── database/
│   ├── db.ts               # Neon + Drizzle client
│   ├── schema.ts           # Drizzle schema entry (re-exports auth schema)
│   └── auth-schema.ts      # Better Auth tables and relations
├── middlewares/
│   ├── errorHandler.ts     # ApiError and 500 error responses
│   ├── notFound.ts         # 404 JSON handler
│   ├── requestLogger.ts    # Request duration / status logging
│   ├── requireAuth.ts      # Placeholder
│   └── validate.ts         # Zod validation middleware
├── routes/
│   ├── index.ts            # API v1 router
│   └── users/
│       ├── login.routes.ts # Login route stub
│       └── user.routes.ts  # Empty
├── utils/
│   ├── auth.ts             # Better Auth configuration
│   ├── error.ts            # ApiError class
│   └── logger.ts           # tslog logger
└── openapi.json            # OpenAPI 3.1 spec used by Scalar docs
```

## Scripts

| Command                   | Description                                            |
| ------------------------- | ------------------------------------------------------ |
| `pnpm dev`                | Start dev server with `tsx watch src/server.ts`        |
| `pnpm build`              | Compile with `tsc -p ./tsconfig.build.json` to `dist/` |
| `pnpm start`              | Run compiled server (`node ./dist/server.js`)          |
| `pnpm typecheck`          | Type-check with `tsc --noEmit`                         |
| `pnpm db:generate <name>` | Generate Drizzle migration with a name                 |
| `pnpm db:migrate`         | Apply Drizzle migrations                               |
| `pnpm db:push`            | Push schema directly with Drizzle Kit                  |
| `pnpm test`               | Placeholder script; exits with an error                |

## Testing

No test suite is configured yet. `pnpm test` is a placeholder that exits with an error. Run `pnpm typecheck` to verify types.
