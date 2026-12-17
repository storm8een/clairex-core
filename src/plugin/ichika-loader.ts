// import { plugin } from "bun";
// import { logIchikaException } from '../core/utils';

// plugin({
//   name: "Ichika-loader",
//   setup(build) {
//     build.onLoad({ filter: /\.cx$/ }, async ({ path }) => {
//       const contents = await Bun.file(path).text();

//       validate(contents, path);

//       return {
//         contents: contents,
//         loader: "ts",
//       };
//     });
//   },
// });

// export const validate = (content: string, filePath: string): void => {
//   // Rule 1: Must export a class
//   if (!/^\s*export\s+(default\s+)?class\s+\w+/m.test(content)) {
//     throw new Error(`[Ichika] ${filePath}: .cx files must export a class`);
//   }

//   // Rule 2: All methods must have explicit return types
//   const lines = content.split(/\r?\n/);
//   const methodLines = lines.filter(
//     (line) =>
//       line.includes("(") &&
//       line.includes(")") &&
//       line.includes("{") &&
//       /^\s*(private|public|protected|override)\s/.test(line),
//   );

//   for (const line of methodLines) {
//     if (line.includes("constructor")) continue;
//     // console.log("FAILING LINE:", line); // ← add this
//     const afterParen = line.substring(line.lastIndexOf(")"));
//     if (!afterParen.includes(":")) {
//       logIchikaException("IchikaPlugin", 0, `Missing return type: ${filePath}`);
//       // throw new Error(`[Ichika] .cx validation failed`);
//       process.exit(1);
//     }
//   }

//   // Rule 3: Validators: c.valid<T>() usage without validator → reject
//   // Rule 4: explicit types on all parameters
// };


import { plugin } from "bun";
import ts from "typescript";
import { checkText, formatViolation } from "@Ichika/rules";

plugin({
  name: "Ichika-loader",
  setup(build) {
    build.onLoad({ filter: /\.cx$/ }, async ({ path }) => {
      const contents = await Bun.file(path).text();

      // Run every rule from @Ichika/rules on this file
      const violations = checkText(ts, path, contents);

      // Print every problem with file:line:column, not just the first one
      for (const v of violations) {
        console.error(`[Ichika] ${formatViolation(path, v)}`);
      }

      // Errors stop the run; warnings are printed but let the file load
      if (violations.some((v) => v.severity === "error")) process.exit(1);

      return { contents, loader: "ts" };
    });
  },
});