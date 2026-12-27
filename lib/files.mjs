import { readdirSync, readFileSync, statSync } from "node:fs"
import { extname, join } from "node:path"
import { scan } from "./scan.mjs"


const types = new Set([".lua", ".luau"])
const skip = new Set(["node_modules", ".git"])


const walk = (path, out) => {
  for (const item of readdirSync(path, { withFileTypes: true })) {
    const full = join(path, item.name)

    if (item.isDirectory() && !skip.has(item.name)) walk(full, out)
    else if (item.isFile() && types.has(extname(item.name).toLowerCase())) out.push(full)
  }
  return out
}


const list = paths => {
  const out = new Set()

  for (const path of paths) {
    const info = statSync(path, { throwIfNoEntry: false })
    if (!info) throw new Error(`${path} was not found`)

    if (info.isDirectory()) walk(path, []).forEach(f => out.add(f))
    else out.add(path)
  }
  return [...out]
}



export const check = paths => {
  const files = list(paths)
  if (!files.length) throw new Error("no .lua or .luau file was found")

  const found = []
  for (const file of files) {
    const hits = scan(readFileSync(file, "utf8"))
    if (hits.length) found.push({ file, hits })
  }

  const all = found.flatMap(f => f.hits)
  const errors = all.filter(h => h.level === "error").length

  return { files: files.length, errors, warns: all.length - errors, found }
}


const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`


export const show = res => {
  if (!res.found.length) return `nothing found in ${plural(res.files, "file")}`

  const lines = []
  for (const { file, hits } of res.found) {
    const wide = Math.max(...hits.map(h => `${h.line}:${h.col}`.length))
    const name = Math.max(...hits.map(h => h.rule.length))

    lines.push(file)
    for (const h of hits) {
      lines.push(`  ${`${h.line}:${h.col}`.padEnd(wide)}  ${h.level.padEnd(5)}  ${h.rule.padEnd(name)}  ${h.match}`)
    }
    lines.push("")
  }

  lines.push(`${plural(res.errors + res.warns, "problem")} in ${res.found.length} of ${plural(res.files, "file")}`)
  return lines.join("\n")
}
