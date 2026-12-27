import { lex } from "./lexer.mjs"
import { rules } from "./rules.mjs"


const hide = s => `${s.slice(0, Math.min(12, s.length >> 1))}... (${s.length} chars)`


const decode = s => {
  const flat = s.replace(/\s+/g, "")
  if (flat.length < 24 || !/^[A-Za-z0-9+/_-]+=*$/.test(flat)) return null

  const text = Buffer.from(flat, "base64").toString("latin1")
  return /^[\x20-\x7e\r\n\t]+$/.test(text) ? text : null
}


const chunks = toks => {
  const code = toks.filter(t => t.kind !== "comment")
  const out = toks.filter(t => t.kind === "comment").map(t => ({ text: t.text, at: t.at }))


  for (let i = 0; i < code.length; i++) {
    if (code[i].kind !== "string") continue

    const item = { text: code[i].text, at: code[i].at }
    while (code[i + 1]?.kind === "join" && code[i + 2]?.kind === "string") {
      i += 2
      item.text += code[i].text
    }
    out.push(item)
  }


  return out
}


const places = src => {
  const starts = [0]
  for (let i = 0; i < src.length; i++) if (src[i] === "\n") starts.push(i + 1)

  return at => {
    let lo = 0
    let hi = starts.length - 1

    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1
      if (starts[mid] <= at) lo = mid
      else hi = mid - 1
    }
    return { line: lo + 1, col: at - starts[lo] + 1 }
  }
}



export const scan = src => {
  const toks = lex(src)
  const place = places(src)
  const skip = new Set(
    toks.filter(t => t.kind === "comment" && /leakcheck:\s*ignore/.test(t.text)).map(t => place(t.at).line)
  )
  const found = []


  for (const { text, at } of chunks(toks)) {
    const pos = place(at)
    if (skip.has(pos.line)) continue

    for (const body of [text, decode(text)]) {
      if (!body) continue

      for (const { id, level, re } of rules) {
        const hit = re.exec(body)
        if (hit) found.push({ ...pos, level, rule: id, match: hide(hit[0]) })
      }
    }
  }


  return found.sort((a, b) => a.line - b.line || a.col - b.col)
}
