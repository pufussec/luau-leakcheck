import { test } from "node:test"
import assert from "node:assert/strict"
import { scan } from "../lib/scan.mjs"


const id = "1".repeat(18)
const tok = "x".repeat(68)
const hook = ["https://discord", ".com/api/web", "hooks/", id, "/", tok].join("")
const ids = src => scan(src).map(h => h.rule)



test("finds a plain webhook", () => {
  const [hit] = scan(`\n  local a = "${hook}"`)

  assert.equal(hit.rule, "discord-webhook")
  assert.deepEqual([hit.line, hit.col], [2, 13])
})


test("never prints the secret", () => {
  assert.ok(!JSON.stringify(scan(`local a = "${hook}"`)).includes(tok))
})


test("joins constant strings", () => {
  const cut = hook.length >> 1
  assert.deepEqual(ids(`local a = "${hook.slice(0, 15)}" .. ('${hook.slice(15, cut)}') .. [[${hook.slice(cut)}]]`), ["discord-webhook"])
})


test("reads escapes", () => {
  const dec = [...hook].map(c => `\\${c.charCodeAt(0)}`).join("")
  const hex = [...hook].map(c => `\\x${c.charCodeAt(0).toString(16)}`).join("")

  assert.deepEqual(ids(`local a = "${dec}"`), ["discord-webhook"])
  assert.deepEqual(ids(`local a = "${hex}"`), ["discord-webhook"])
})


test("reads base64", () => {
  assert.deepEqual(ids(`local a = "${Buffer.from(hook).toString("base64")}"`), ["discord-webhook"])
})


test("reads comments, long strings and backticks", () => {
  assert.deepEqual(ids(`-- ${hook}`), ["discord-webhook"])
  assert.deepEqual(ids(`--[==[\n${hook}\n]==]`), ["discord-webhook"])
  assert.deepEqual(ids(`local a = [=[${hook}]=]`), ["discord-webhook"])
  assert.deepEqual(ids("local a = `" + hook + "?wait={yes}`"), ["discord-webhook"])
})


test("finds the other keys", () => {
  const list = {
    "discord-token": `M${"a".repeat(23)}.${"b".repeat(6)}.${"c".repeat(38)}`,
    "roblox-cookie": ["_|WARNING:-DO-NOT-", "SHARE-THIS.--abc"].join(""),
    "github-token": `gh${"p"}_${"a".repeat(36)}`,
    "google-key": `AI${"za"}${"a".repeat(35)}`,
    "stripe-key": `sk${"_live_"}${"a".repeat(24)}`,
    "telegram-token": `123456789:${"AA"}${"a".repeat(33)}`,
    "private-key": ["-----BEGIN RSA PRI", "VATE KEY-----"].join(""),
    "bearer": `Bearer ${"a".repeat(30)}`,
    "plain-http": "http://example.com/a",
    "remote-code": "https://pastebin.com/raw/abc"
  }

  for (const [rule, text] of Object.entries(list)) assert.deepEqual(ids(`x("${text}")`), [rule])
})


test("a fixed commit is fine, a branch is not", () => {
  const base = "https://raw.githubusercontent.com/a/b"

  assert.deepEqual(ids(`x("${base}/${"a1".repeat(20)}/main.lua")`), [])
  assert.deepEqual(ids(`x("${base}/main/main.lua")`), ["remote-code"])
})


test("leaves normal code alone", () => {
  assert.deepEqual(ids(`
    local a, b = "https://pufus.win", "Bearer YOUR_API_KEY"
    local c = a .. b .. ...
    local d = t[ [[x]] ] or "it's \\"fine\\""
    local e = "http://localhost:8080"
    print(1 .. 2, a[b[1]])
  `), [])
})


test("ignores a line when told to", () => {
  assert.deepEqual(ids(`local a = "${hook}" -- leakcheck: ignore\nlocal b = "${hook}"`), ["discord-webhook"])
})


test("survives broken files", () => {
  for (const src of ["", '"abc', "[==[abc", "--[[abc", '"\\', "`{", '"\\u{ffffff}"', '"\\z', "[="]) scan(src)
})


test("stays fast on a big file", () => {
  const now = performance.now()
  scan(`local a = "${"ab ".repeat(700000)}"\n${'x = "a" .. "b"\n'.repeat(60000)}`)
  assert.ok(performance.now() - now < 5000)
})
