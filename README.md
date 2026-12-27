# luau-leakcheck

Finds webhooks, tokens and keys in Lua and Luau scripts before you release them.

```
npx github:pufussec/luau-leakcheck src
```

```
src/main.luau
  12:14  error  discord-webhook  https://disc... (121 chars)
  40:9   warn   plain-http       http://examp... (31 chars)

2 problems in 1 of 8 files
```

It has no dependencies, makes no network requests and never prints a whole secret. It needs Node 20 or newer, and Git for the command above.

## Why not a normal secret scanner

Those read text. This one reads Lua, so it also sees the usual ways of hiding a string:

```lua
local a = "https://discord.com/api/" .. "webhooks/" .. "..."
local b = "\104\116\116\112..."
local c = "aHR0cHM6Ly9kaXNjb3JkLmNvbS9hcGkv..."
```

If a script can find it in a millisecond, so can the person who downloads your script.

## What it looks for

| Rule | Level | |
|---|---|---|
| `discord-webhook` | error | Anyone who has it can post, or delete it |
| `discord-token` | error | Full control of the bot |
| `roblox-cookie` | error | Full access to the account |
| `github-token` | error | |
| `google-key` | error | |
| `stripe-key` | error | Live secret and restricted keys |
| `telegram-token` | error | |
| `private-key` | error | PEM blocks |
| `bearer` | warn | A fixed `Authorization` value |
| `plain-http` | warn | Can be read and changed on the way |
| `remote-code` | warn | Pastebin, or GitHub without a fixed commit. Whoever owns the link can change your script |

Comments are checked too.

## Options

```
luau-leakcheck [paths] [--strict] [--json]
```

`--strict` makes warnings fail as well. `--json` prints the result for other tools.

It exits with `0` when clean, `1` when it found something and `2` when it could not run.

To accept one line, say so on that line:

```lua
local url = "http://192.168.0.10/status" -- leakcheck: ignore
```

## In GitHub Actions

```yaml
- uses: actions/checkout@v4
- uses: pufussec/luau-leakcheck@v1
  with:
    paths: src
```

## What it can't see

Strings built at runtime, such as `string.char(...)`, a loop or your own cipher. A clean result means that no known pattern was found. It doesn't mean there is no secret.

And if it does find one, hiding it better is not the fix. The [security guide](https://github.com/pufussec/luau-security-guide/blob/main/guide/2-secrets.md) explains what is.

## About

Made by [Pufus](https://pufus.win), where we protect and license Lua scripts. MIT license. If a rule is missing or fires when it shouldn't, open an issue, with a fake secret please.
