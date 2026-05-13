#!/usr/bin/env node

import * as path from "node:path";
import * as fs from "node:fs";
import { parseArgs } from "node:util";

import { hotload } from "./loader.ts";
import { toFileURL } from "./utils.ts";

// Parse the arguments
const { positionals, values } = parseArgs({
    args: process.argv.slice(2), // Exclude 'node' and script name
    options: {
        help: {
            type: "boolean",
            short: "h",
            description: "Show this help message",
            default: false,
        },
        dump: {
            type: "string",
            short: "d",
            description: "Dump the rewritten source of a module for debugging",
            default: undefined,
        },
    },
    allowPositionals: true, // Allow positional arguments
});

const helpMsg = `Usage: node loader.js [options] <module1> <module2> ...
Options:
  --help, -h    Show this help message
  --dump, -d    Dump the rewritten source of a module for debugging
`;

if (values.help || !positionals.length) {
    process.stdout.write(helpMsg);
    process.exit(0);
}

let dumpTarget = values.dump;
if (dumpTarget) {
    const stat = fs.statSync(dumpTarget, { throwIfNoEntry: false });
    if (stat && !stat.isDirectory()) {
        console.error(`Dump target ${dumpTarget} is not a directory`);
        process.exit(1);
    }
    fs.mkdirSync(dumpTarget, { recursive: true });
}

for (const hotModule of positionals) {
    const modulePath = path.resolve(process.cwd(), hotModule);
    const moduleUrl = toFileURL(modulePath);
    await hotload(moduleUrl, undefined, { with: { hotModule: "true" } });
}
