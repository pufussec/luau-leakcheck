export const rules = [
  { id: "discord-webhook", level: "error", re: /https?:\/\/(?:\w+\.)?discord(?:app)?\.com\/api\/(?:v\d+\/)?webhooks\/\d{17,20}\/[\w-]{60,}/i },
  { id: "discord-token", level: "error", re: /(?<![\w-])[MNO][\w-]{23,27}\.[\w-]{6}\.[\w-]{27,40}(?![\w-])/ },
  { id: "roblox-cookie", level: "error", re: /_\|WARNING:-DO-NOT-SHARE-THIS[^\s"']*/ },
  { id: "github-token", level: "error", re: /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_\w{60,})/ },
  { id: "google-key", level: "error", re: /\bAIza[\w-]{35}/ },
  { id: "stripe-key", level: "error", re: /\b[sr]k_live_[A-Za-z0-9]{20,}/ },
  { id: "telegram-token", level: "error", re: /\b\d{8,10}:AA[\w-]{33}(?![\w-])/ },
  { id: "private-key", level: "error", re: /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY-----/ },
  { id: "bearer", level: "warn", re: /\bBearer\s+[\w.~+\/-]{20,}=*/ },
  { id: "plain-http", level: "warn", re: /\bhttp:\/\/(?!localhost\b|127\.|schemas\.|www\.w3\.org)[\w.-]+[^\s"'<>]*/i },
  { id: "remote-code", level: "warn", re: /https?:\/\/(?:pastebin\.com\/raw|(?:raw|gist)\.githubusercontent\.com\/(?![\w.-]+\/[\w.-]+\/(?:raw\/)?[\da-f]{40}\/))[^\s"'<>]*/i }
]
