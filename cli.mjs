#!/usr/bin/env node
import { check, show } from "./lib/files.mjs"


const args = process.argv.slice(2)
const flags = args.filter(a => a.startsWith("-"))
const paths = args.filter(a => !a.startsWith("-"))
const known = ["--strict", "--json", "--help"]

const usage = "usage: luau-leakcheck [paths] [--strict] [--json]"
const wrong = flags.find(f => !known.includes(f))


if (wrong) {
  console.error(`unknown option ${wrong}\n${usage}`)
  process.exitCode = 2
} else if (flags.includes("--help")) {
  console.log(usage)
} else {
  try {
    const res = check(paths.length ? paths : ["."])
    console.log(flags.includes("--json") ? JSON.stringify(res, null, 2) : show(res))
    process.exitCode = res.errors || (flags.includes("--strict") && res.warns) ? 1 : 0
  } catch (err) {
    console.error(err.message)
    process.exitCode = 2
  }
}
