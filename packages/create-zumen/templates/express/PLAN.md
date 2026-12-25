# Plan: `create-bun` scaffold CLI

> Assumption: the CLI/package name is **`bun`**, so the published package is `create-bun` (`npm create bun@latest`). Check `npm view create-bun` before committing to it — the name is likely taken and implies Bun-only, which it isn't. Everything below is unaffected by renaming.

## 1. Goal

A zero-runtime-dependency Node CLI that scaffolds a starter project from one of three templates, adapts it to the chosen package manager (`bun`, `npm`, `pnpm`), and installs dependencies automatically.

Experience:

```bash
npm create bun@latest
# or: bun create bun / pnpm create bun

? Template:        Express │ Elysia │ Turborepo
? Package manager: bun │ npm │ pnpm

→ copies template → patches for PM → installs deps → prints next steps
```

## 2. Repository layout

```
create-bun/
  bin/index.js            # CLI entry, plain Node ESM, no dependencies, Node >= 20
  templates/
    express/              # snapshot of the current express-starter-template
    elysia/               # full-stack Elysia mirror of express
    turbo/                # apps/api (Elysia full stack) + apps/web (TanStack)
  test/scaffold.test.js   # node:test matrix
  package.json            # "bin": { "create-bun": "bin/index.js" }, "files": ["bin", "templates"]
```

No build step, no prompt library (`node:readline/promises`, `node:fs.cp`, `node:util` `parseArgs`).

## 3. CLI flow

1. **Read args:** `create-bun [project-name] --template <express|elysia|turbo> --pm <bun|npm|pnpm> --yes`. Anything missing is prompted interactively; `--yes` picks defaults (no prompts).
2. **Resolve target directory:** positional name, default `<template>-app`. Refuse if it exists and is non-empty.
3. **Copy template** with a filter that skips `.git`, `node_modules`, `dist`, lockfiles, `.env`, and `pnpm-workspace.yaml` (handled per PM below).
4. **Patch for the selected package manager** (see table).
5. **Restore dotfiles:** rename `gitignore` → `.gitignore`; copy `.env.example` → `.env` so the project runs immediately.
6. **Set `name`** in root `package.json` to the target directory name.
7. **Auto-install:** spawn `<pm> install` with `cwd` = target and inherited stdio.
   - On failure: keep the scaffolded files, print the manual command, exit non-zero.
8. **Print next steps:** `cd <dir>`, `<pm> run dev`, and the DB/`.env` reminder where relevant.

## 4. Package-manager patching

|                                   | pnpm                                     | npm                                             | bun         |
| --------------------------------- | ---------------------------------------- | ----------------------------------------------- | ----------- |
| `package.json` → `packageManager` | `pnpm@<pinned>`                          | remove                                          | remove      |
| `package.json` → `devEngines`     | keep                                     | remove                                          | remove      |
| `pnpm-workspace.yaml`             | keep (turbo: add `packages: ["apps/*"]`) | delete                                          | delete      |
| Lockfiles                         | none copied                              | none copied                                     | none copied |
| Turbo workspace field             | `pnpm-workspace.yaml`                    | `workspaces: ["apps/*"]` in root `package.json` | same as npm |

Scripts stay identical across PMs (`tsx watch …`, `tsc`, `turbo dev`) because they invoke binaries directly.

Bun note: if Bun's install rejects a build script (esbuild, etc.), record the exact `trustedDependencies` entry in the Bun template's root `package.json` — do not add pnpm's `allowBuilds` config.

## 5. Templates

All three mirror the current Express stack: Express/Elysia, TypeScript, Drizzle ORM (Postgres/Neon), Better Auth, Zod, Scalar docs, structured logging, `.env.example`, README.

### `express`

Direct copy of this repo's `src/`, `drizzle.config.ts`, `tsconfig*.json`, `.env.example`, README. Strip local state only. This repo stays the reference; the template is a manual snapshot.

### `elysia`

Same module layout as express, ported to Elysia:

- Elysia app with health route, validation via Zod, OpenAPI/Scalar docs via Elysia's plugin where available, same error-handler/middleware shape.
- Drizzle + Neon config identical, `drizzle.config.ts`, same migration scripts.
- Better Auth mounted on the Elysia app, same env vars.
- Build/run scripts equivalent to express (`tsx watch`, `tsc`, drizzle kit).

### `turbo`

Turborepo monorepo, no shared package unless duplication forces it:

- Root: `turbo.json` (`dev`, `build`, `typecheck` pipelines), root `package.json`, workspace config per the PM table.
- `apps/api`: the Elysia full-stack template on port 3000, CORS allowing the web origin.
- `apps/web`: Vite + React + TypeScript, TanStack Router (file-based routes), TanStack Query, typed fetch to the API using an env-configured base URL, one demo query hitting the API health route.
- Root scripts: `dev` runs both via turbo; README with the two-terminal option.

Build `turbo` as a real working app first (install, typecheck, run), then copy it into `templates/turbo`.

## 6. Verification

- **Logic test (`node --test`):** for each template × each PM, scaffold into a fresh temp dir with `--yes` and install skipped (test calls the internal copy/patch function, not the full CLI) and assert:
  - expected files exist, no lockfiles / `pnpm-workspace.yaml` when it shouldn't be there, `.gitignore` restored, `.env` exists,
  - `package.json` parses, name matches, `packageManager` / `devEngines` / `workspaces` match the table.
- **Smoke matrix (manual or CI before publish):** for all 9 combinations run the full CLI (with install), then `<pm> run typecheck` and build. This is the only step that proves deps resolve under each PM.
- **Pack check:** `npm pack --dry-run` shows `bin/` and all `templates/` including dotfiles; remember npm strips `.gitignore`, hence the `gitignore` filename.

## 7. Publishing

- `package.json`: `name`, `version: 0.1.0`, `type: module`, `engines.node >= 20`, `bin`, `files: ["bin", "templates"]`, license, repo URL.
- `npm publish --access public`; users run `npm create bun@latest`.
- No CI, no release automation, no update path for already-scaffolded projects in v1.

## 8. Out of scope

Versioning/changelogs, template syncing automation, upgrade command, other package managers (yarn), installing/running migrations against a real DB during scaffold (`.env` is left as a placeholder).

---

**Assumption to confirm:** `create-bun` as the package name (`bun` was the answer to the naming question).

Skipped: publish automation, template drift tooling, auto-running migrations. Risk: npm strips `.gitignore` from published files, and the 9-combination install matrix is where breakage will hide — run it before every publish.
