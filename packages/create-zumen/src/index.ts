#!/usr/bin/env node
import * as p from "@clack/prompts";
import { cp } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

p.intro("create-rakit");

const templatePath = fileURLToPath(new URL("../templates", import.meta.url));

const main = async () => {
  const name = await p.text({
    message: "Enter project name",
  });

  if (p.isCancel(name)) {
    p.log.message("Operation cancelled");
    process.exit(1);
  }

  const destinationPath = path.join(process.cwd(), name);

  const template = await p.select({
    message: "Pick one template",
    options: [
      { value: "express", label: "Express", hint: "Single backend app" },
      { value: "elysia", label: "Elysia", hint: "Single backend app" },
      {
        value: "turborepo",
        label: "Turborepo",
        hint: "TanStack Query + TanStack Router + Elysia",
      },
    ],
  });

  if (p.isCancel(template)) {
    p.log.message("Operation cancelled");
    process.exit(1);
  }

  const sourcePath = path.resolve(templatePath, template);

  const packageManager = await p.select({
    message: "Pick one package manager",
    options: [
      { value: "Bun", label: "Bun", hint: "Recommended" },
      { value: "NPM", label: "NPM" },
      { value: "PNPM", label: "PNPM" },
    ],
  });

  const spinner = p.spinner();
  spinner.start(
    `Scaffolding ${String(template)} template for ${String(packageManager)}`,
  );

  await cp(sourcePath, destinationPath, { recursive: true });

  spinner.stop(`Scaffolded ${String(template)}`);

  p.outro("Happy building!");
};

main().catch((err) => {
  p.log.error(err.message);
  process.exit(1);
});
