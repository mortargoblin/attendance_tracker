// rewrites the absolute SF: paths node writes into coverage/lcov.info to paths
// relative to the repo root (client/js/...), which is what sonar expects.
// run from the client folder, after the tests.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const file = "coverage/lcov.info";
const repoRoot = path.resolve(process.cwd(), "..");

if (!fs.existsSync(file)) {
    console.error(`${file} not found: run the tests first`);
    process.exit(1);
}

const fixed = fs
    .readFileSync(file, "utf8")
    .split(/\r?\n/)
    .map((line) => {
        if (!line.startsWith("SF:")) return line;
        let source = line.slice(3);
        if (source.startsWith("file:")) source = fileURLToPath(source);
        if (!path.isAbsolute(source)) source = path.resolve(process.cwd(), source);
        return "SF:" + path.relative(repoRoot, source).split(path.sep).join("/");
    })
    .join("\n");

fs.writeFileSync(file, fixed);
console.log(`fixed paths in ${file}`);
