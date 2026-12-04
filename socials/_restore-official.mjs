import fs from "fs";

const path = new URL("./rooms.json", import.meta.url);
const data = JSON.parse(fs.readFileSync(path, "utf8"));

const official = [
  {
    name: "PulseChain",
    url: "https://t.me/PulsechainCom",
    platform: "telegram",
    kind: "group",
    official: true,
    group: "Official",
    note: "",
  },
  {
    name: "PulseX",
    url: "https://t.me/PulseXcom",
    platform: "telegram",
    kind: "group",
    official: true,
    group: "Official",
    note: "",
  },
  {
    name: "PulseDEV",
    url: "https://t.me/PulseDEV",
    platform: "telegram",
    kind: "group",
    official: true,
    group: "Official",
    note: "",
  },
  {
    name: "HEX",
    url: "https://t.me/HEXcrypto",
    platform: "telegram",
    kind: "group",
    official: true,
    group: "Official",
    note: "",
  },
  {
    name: "HEX Dev",
    url: "https://t.me/HEXcryptoDev",
    platform: "telegram",
    kind: "group",
    official: true,
    group: "Official",
    note: "",
  },
  {
    name: "Hedron",
    url: "https://t.me/HedronCrypto",
    platform: "telegram",
    kind: "group",
    official: true,
    group: "Official",
    note: "",
  },
  {
    name: "Icosa",
    url: "https://t.me/IcosaCrypto",
    platform: "telegram",
    kind: "group",
    official: true,
    group: "Official",
    note: "",
  },
];

const seen = new Set(
  data.rooms.map((r) => String(r.url).toLowerCase().replace(/\/$/, ""))
);

for (const r of data.rooms) {
  if (/reddit\.com\/r\/pulsechain\/?$/i.test(r.url)) {
    r.official = true;
    r.group = "Official";
    r.note = "~31k members";
  }
  if (/reddit\.com\/r\/hexcrypto\/?$/i.test(r.url)) {
    r.official = true;
    r.group = "Official";
    r.note = "~29k members";
  }
}

const toAdd = [];
for (const r of official) {
  const key = r.url.toLowerCase().replace(/\/$/, "");
  if (seen.has(key)) continue;
  toAdd.push(r);
  seen.add(key);
}

const xEnd = data.rooms.findIndex((r) => r.platform !== "x");
const insertAt = xEnd === -1 ? data.rooms.length : xEnd;
data.rooms.splice(insertAt, 0, ...toAdd);
data.updated = "2026-12-04";
data.tagline =
  "X groups, X accounts, official + community Telegram, and Reddit — links only.";

fs.writeFileSync(path, JSON.stringify(data, null, 2) + "\n");
console.log(
  JSON.stringify({
    added: toAdd.length,
    total: data.rooms.length,
    official: data.rooms.filter((r) => r.official).length,
  })
);
