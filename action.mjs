import { check, show } from "./lib/files.mjs"


const get = name => (process.env[`INPUT_${name.toUpperCase()}`] ?? "").trim()

const paths = get("paths").split("\n").map(p => p.trim()).filter(Boolean)
const strict = get("strict") === "true"


try {
  const res = check(paths.length ? paths : ["."])
  console.log(show(res))
  process.exitCode = res.errors || (strict && res.warns) ? 1 : 0
} catch (err) {
  console.error(err.message)
  process.exitCode = 2
}
