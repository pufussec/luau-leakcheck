const simple = { a: "\x07", b: "\b", f: "\f", n: "\n", r: "\r", t: "\t", v: "\v" }


const unescape = raw => raw.replace(
  /\\(?:z\s*|x([\da-fA-F]{2})|u\{([\da-fA-F]{1,6})\}|(\d{1,3})|\r\n|([\s\S]))/g,
  (all, hex, uni, dec, ch) => {
    if (hex) return String.fromCharCode(parseInt(hex, 16))
    if (uni) return parseInt(uni, 16) <= 0x10ffff ? String.fromCodePoint(parseInt(uni, 16)) : ""
    if (dec) return String.fromCharCode(Number(dec) & 255)
    if (ch) return simple[ch] ?? ch
    return ""
  }
)


const long = (src, i) => {
  const open = /\[(=*)\[/y
  open.lastIndex = i
  const m = open.exec(src)
  if (!m) return null

  const from = i + m[0].length
  const at = src.indexOf(`]${m[1]}]`, from)
  const to = at < 0 ? src.length : at

  return { text: src.slice(from, to), end: at < 0 ? to : to + m[0].length }
}


const quoted = (src, i) => {
  const q = src[i]
  let j = i + 1

  while (j < src.length && src[j] !== q && (q === "`" || src[j] !== "\n")) {
    if (src[j] === "\\" && src[j + 1] === "z") {
      j += 2
      while (/\s/.test(src[j] ?? "")) j++
    } else {
      j += src[j] === "\\" ? 2 : 1
    }
  }

  return { text: unescape(src.slice(i + 1, j)), end: Math.min(j + 1, src.length) }
}



export const lex = src => {
  const out = []
  let i = 0


  while (i < src.length) {
    const ch = src[i]

    if (/\s/.test(ch)) {
      i++
      continue
    }

    if (ch === "-" && src[i + 1] === "-") {
      const block = long(src, i + 2)
      const eol = src.indexOf("\n", i)
      const end = block ? block.end : eol < 0 ? src.length : eol

      out.push({ kind: "comment", text: block ? block.text : src.slice(i + 2, end), at: i })
      i = end
      continue
    }

    const str = ch === '"' || ch === "'" || ch === "`" ? quoted(src, i) : ch === "[" ? long(src, i) : null
    if (str) {
      out.push({ kind: "string", text: str.text, at: i })
      i = str.end
      continue
    }

    if (ch === "." && src[i + 1] === "." && src[i + 2] !== ".") {
      out.push({ kind: "join", at: i })
      i += 2
      continue
    }

    if (ch === "." && src[i + 1] === ".") {
      out.push({ kind: "other", at: i })
      i += 3
      continue
    }

    if (ch !== "(" && ch !== ")") out.push({ kind: "other", at: i })
    i++
  }


  return out
}
