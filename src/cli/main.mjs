#!/usr/bin/env node
import { writeOutput } from "./report.mjs";
import { runCli } from "./run.mjs";

const { exitCode, output } = await runCli(process.argv.slice(2));
writeOutput(output);
process.exitCode = exitCode;
