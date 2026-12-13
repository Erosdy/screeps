import { execSync } from "node:child_process";
import resolve from "@rollup/plugin-node-resolve";
import typescript from "@rollup/plugin-typescript";

// Hash du commit compilé, loggé à chaque global reset pour savoir quel code tourne.
const build = (() => {
  try {
    return execSync("git rev-parse --short HEAD", { encoding: "utf8" }).trim();
  } catch {
    return "dev";
  }
})();

export default {
  input: "src/main.ts",
  output: {
    file: "dist/main.js",
    format: "cjs",
    sourcemap: true,
    intro: `const __BUILD__ = ${JSON.stringify(build)};`,
  },
  plugins: [
    resolve(),
    typescript({
      tsconfig: "./tsconfig.json",
      noEmit: false,
      // Une erreur de type fait échouer le build au lieu d'un simple avertissement (#22).
      noEmitOnError: true,
      outDir: "dist",
      rootDir: "src",
    }),
  ],
};
