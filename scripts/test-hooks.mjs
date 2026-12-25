// Lets `npm test` run the site's TypeScript modules straight from src/ with Node's built-in test
// runner (Node strips the types itself, so no test framework or compiler is needed). This hook adds
// the three things the Next.js bundler normally does for those imports:
//   - the "@/..." alias from tsconfig.json (→ src/...)
//   - imports without a file extension ("./format" → ./format.ts)
//   - JSON imports without `with { type: "json" }` (the image manifest)
// Only plain .ts modules can be tested this way: components (.tsx) need a browser and are covered
// by building the site instead.
import { existsSync, readFileSync, statSync } from "node:fs";
import { createRequire, registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const src = path.join(root, "src");
const packageJson = pathToFileURL(path.join(root, "package.json")).href;

const isFile = (f) => existsSync(f) && statSync(f).isFile();
const findFile = (base) => [base, `${base}.ts`, path.join(base, "index.ts")].find(isFile);

// React is published as CommonJS, whose named exports (useSyncExternalStore...) Node can't see from
// an ES module; this stand-in module re-exports them by name.
const REACT = "everon-test:react";
const reactModule = () => {
  const require = createRequire(packageJson);
  const file = require.resolve("react"); // by path, so these requires don't come back through the hook
  const names = Object.keys(require(file)).filter((k) => /^[A-Za-z_$][\w$]*$/.test(k) && k !== "default");
  return [
    `import { createRequire } from "node:module";`,
    `const react = createRequire(${JSON.stringify(packageJson)})(${JSON.stringify(file)});`,
    `export default react;`,
    `export const { ${names.join(", ")} } = react;`,
  ].join("\n");
};

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "react" && context.conditions?.includes("import")) return { url: REACT, shortCircuit: true };
    let base = null;
    if (specifier.startsWith("@/")) base = path.join(src, specifier.slice(2));
    else if (/^\.\.?\//.test(specifier) && context.parentURL?.startsWith("file:") && !context.parentURL.includes("/node_modules/")) {
      base = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
    }
    const file = base && findFile(base);
    return nextResolve(file ? pathToFileURL(file).href : specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === REACT) return { format: "module", source: reactModule(), shortCircuit: true };
    if (url.startsWith("file:") && !url.includes("/node_modules/")) {
      if (url.endsWith(".json") && fileURLToPath(url).startsWith(src)) {
        return { format: "module", source: `export default ${readFileSync(fileURLToPath(url), "utf8")};`, shortCircuit: true };
      }
      // The project's .ts files are ES modules (saves Node guessing, and the warning it prints when it does).
      if (url.endsWith(".ts")) return nextLoad(url, { ...context, format: "module-typescript" });
    }
    return nextLoad(url, context);
  },
});
