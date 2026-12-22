// Real screens of the product at PC width, with the box of everything the demo will point at: node capture/capture.mjs [capture/steps.json]
// It opens its own empty Chrome (no logins, no profile) and refuses every host that is not in "allow", so it cannot touch live data by accident.
import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url"; import { chromium } from "playwright-core";
const S = JSON.parse(fs.readFileSync(process.argv[2] ?? "capture/steps.json", "utf8")), [width, height] = S.size ?? [1280, 1360], base = /^https?:/.test(S.url) ? S.url : pathToFileURL(path.resolve(S.url)).href;
const allow = new Set([...(S.allow ?? []), base.startsWith("http") ? new URL(base).host : ""]), blocked = new Set(), out = "public/app"; fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true }), ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: S.sharpness ?? 2, locale: S.locale });
await ctx.route("**/*", (r) => { const u = new URL(r.request().url()); if (["data:", "blob:", "about:"].includes(u.protocol) || (u.protocol === "file:" && base.startsWith("file:")) || allow.has(u.host)) return r.continue(); blocked.add(u.host); return r.abort(); });
const page = await ctx.newPage(); page.setDefaultTimeout(8000); const boxes = {}, errors = []; page.on("pageerror", (e) => errors.push(e.message)); await page.goto(base);
const settle = () => page.waitForTimeout(S.settle ?? 500);
for (const s of S.steps) try {
  if (s.goto) await page.goto(new URL(s.goto, base).href); if (s.css) await page.addStyleTag({ content: s.css }); if (s.eval) await page.evaluate(s.eval);
  if (s.click) await page.locator(s.click).first().click(); if (s.fill) await page.locator(s.fill[0]).first().fill(s.fill[1]); if (s.press) await page.keyboard.press(s.press); if (s.select) await page.locator(s.select[0]).first().selectOption(s.select[1]);
  if (s.waitFor) await page.locator(s.waitFor).first().waitFor(); if (s.wait) await page.waitForTimeout(s.wait);
  if (s.shot) {
    await settle(); await page.screenshot({ path: `${out}/${s.shot}.png` }); const b = {};
    for (const [n, q] of Object.entries(s.boxes ?? {})) { const r = await page.locator(q).first().boundingBox(); if (!r) throw new Error(`"${n}" (${q}) is not visible`); b[n] = [r.x, r.y, r.width, r.height].map((v) => Math.round(v * 10) / 10); }
    const text = await page.evaluate(() => { const z = [...document.querySelectorAll("body *")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && e.getBoundingClientRect().width).map((e) => parseFloat(getComputedStyle(e).fontSize)).sort((a, b) => a - b); return z[z.length >> 1] ?? 16; });
    boxes[s.shot] = { src: `app/${s.shot}.png`, w: width, h: height, text, boxes: b }; console.log(s.shot.padEnd(14), Object.entries(b).map(([n, v]) => `${n} ${v.join(",")}`).join("  "));
  }
} catch (e) { console.error(`STOP at step ${JSON.stringify(s)}\n${e.message.split("\n")[0]}`); await page.screenshot({ path: `${out}/_error.png` }); await browser.close(); process.exit(1); }
fs.writeFileSync(`${out}/boxes.json`, `{\n${Object.entries(boxes).map(([n, b]) => ` ${JSON.stringify(n)}: ${JSON.stringify(b)}`).join(",\n")}\n}\n`); await browser.close();
if (blocked.size) console.log("blocked hosts (add to \"allow\" only if they are safe):", [...blocked].join(", ")); if (errors.length) console.log("page errors:", errors.slice(0, 5));
