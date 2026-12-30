import { codegenEnvTypes } from "./helpers/varlock-codegen.ts";
import { $ } from "./helpers/shell.ts";

await codegenEnvTypes();

const args = process.argv.slice(2);
console.log(`> tsrs --noEmit --project tsconfig.json ${args.join(" ")}`);

await $`pnpm exec tsrs --noEmit --project tsconfig.json ${args}`;
await $`pnpm exec tsrs --noEmit --project scripts/tsconfig.json ${args}`;
console.log("✅ TypeScript check completed");
