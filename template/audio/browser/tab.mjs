// One tab of the user's own Chrome, on elevenlabs.io only. Use it ONLY after the user has said yes to it in this conversation.
// It opens its own tab, never lists or touches the others, never reads cookies, and refuses to act on any other site.
//   node audio/browser/tab.mjs start            leave running in the background; Chrome asks the user to allow it
//   node audio/browser/tab.mjs shot out/tab.jpg | url | eval "<js or @file>" | click <x> <y> | text "<text or @file>" | key '{"key":"Enter","code":"Enter","vk":13}'
//   node audio/browser/tab.mjs fill audio/script/owner.txt      replaces the text in the editor of the page
//   node audio/browser/tab.mjs downloads                         sends this tab's downloads to audio/takes/
//   node audio/browser/tab.mjs close                             closes the tab and disconnects. Always finish with this
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { randomUUID } from "node:crypto";
const Q = ".cache/browser", [op, a, b] = process.argv.slice(2), wait = (ms) => new Promise((r) => setTimeout(r, ms)), HOME = "https://elevenlabs.io/app/speech-synthesis/text-to-speech"; fs.mkdirSync(Q, { recursive: true });
const DATA = process.env.CHROME_DATA ?? { win32: path.join(process.env.LOCALAPPDATA ?? "", "Google/Chrome/User Data"), darwin: path.join(os.homedir(), "Library/Application Support/Google/Chrome") }[process.platform] ?? path.join(os.homedir(), ".config/google-chrome");
const allowed = (u) => /^https:\/\/([a-z0-9-]+\.)*elevenlabs\.io(\/|$)/.test(u), arg = (v) => (v?.startsWith("@") ? fs.readFileSync(v.slice(1), "utf8") : v);
if (op !== "start") {
  if (!op) { console.log("start | shot | url | eval | click | text | key | fill | downloads | close"); process.exit(1); }
  const f = `${Q}/${Date.now()}-${randomUUID().slice(0, 4)}.json`, c = { op, a: op === "fill" ? fs.readFileSync(a, "utf8") : op === "shot" ? path.resolve(a ?? "out/tab.jpg") : arg(a), b }; fs.writeFileSync(`${f}.tmp`, JSON.stringify(c)); fs.renameSync(`${f}.tmp`, f);
  for (let i = 0; !fs.existsSync(`${f}.out`); i++) { if (i > 750) { console.log("no answer: is \"start\" still running?"); process.exit(1); } await wait(80); }
  await wait(30); console.log(fs.readFileSync(`${f}.out`, "utf8")); fs.rmSync(`${f}.out`); process.exit(0);
}
const file = path.join(DATA, "DevToolsActivePort"); if (!fs.existsSync(file)) { console.log("Chrome is not accepting connections. The user can switch it on at chrome://inspect/#remote-debugging"); process.exit(1); }
fs.readdirSync(Q).forEach((f) => fs.rmSync(`${Q}/${f}`)); const [port, where] = fs.readFileSync(file, "utf8").trim().split(/\r?\n/), ws = new WebSocket(`ws://127.0.0.1:${port}${where}`), open = new Map(); let id = 0, sid;
const send = (method, params = {}, s = sid) => new Promise((ok, no) => { const n = ++id; open.set(n, [ok, no]); ws.send(JSON.stringify({ id: n, method, params, ...(s ? { sessionId: s } : {}) })); });
const js = async (expression) => { const x = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true }); return x.exceptionDetails ? { error: x.exceptionDetails.exception?.description ?? x.exceptionDetails.text } : x.result.value; };
const key = async (k) => { for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: k.key, code: k.code ?? k.key, windowsVirtualKeyCode: k.vk, modifiers: k.mod ?? 0, ...(type === "keyDown" && k.text ? { text: k.text } : {}) }); return "ok"; };
ws.onmessage = (e) => { const m = JSON.parse(e.data), p = open.get(m.id); if (p) { open.delete(m.id); m.error ? p[1](new Error(m.error.message)) : p[0](m.result); } }; ws.onclose = () => { console.log("disconnected"); process.exit(0); };
setTimeout(() => { if (!sid) { console.log("Chrome has not been allowed yet"); process.exit(2); } }, 240000);
await new Promise((r) => { ws.onopen = r; }); const { targetId } = await send("Target.createTarget", { url: HOME }, null); sid = (await send("Target.attachToTarget", { targetId, flatten: true }, null)).sessionId; await send("Page.enable"); console.log("tab ready");
const act = { url: () => js("location.href"), eval: (c) => js(c.a), text: async (c) => { await send("Input.insertText", { text: c.a }); return "ok"; }, key: (c) => key(JSON.parse(c.a)),
  shot: async (c) => { fs.mkdirSync(path.dirname(c.a), { recursive: true }); fs.writeFileSync(c.a, Buffer.from((await send("Page.captureScreenshot", { format: "jpeg", quality: 70 })).data, "base64")); return c.a; },
  click: async (c) => { for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: +c.a, y: +c.b, button: type === "mouseMoved" ? "none" : "left", clickCount: 1 }); return "ok"; },
  downloads: async () => { const downloadPath = path.resolve("audio/takes"); fs.mkdirSync(downloadPath, { recursive: true }); await send("Page.setDownloadBehavior", { behavior: "allow", downloadPath }); return downloadPath; },
  fill: async (c) => { if (!(await js("(()=>{const e=document.querySelector('[contenteditable=true],textarea');e?.focus();return !!e})()"))) throw new Error("no text editor on this page"); await js("document.execCommand('selectAll')"); await key({ key: "Backspace", code: "Backspace", vk: 8 });
    for (const [i, l] of c.a.trim().split(/\n+/).entries()) { if (i) await key({ key: "Enter", code: "Enter", vk: 13, text: "\r" }); await send("Input.insertText", { text: l }); } await wait(800); return js("(e=>e.value??e.innerText)(document.querySelector('[contenteditable=true],textarea'))"); } };
for (;;) {
  for (const f of fs.readdirSync(Q).filter((f) => f.endsWith(".json")).sort()) {
    const c = JSON.parse(fs.readFileSync(`${Q}/${f}`, "utf8")); fs.rmSync(`${Q}/${f}`); let r;
    try { if (c.op === "close") { await send("Target.closeTarget", { targetId }, null); fs.writeFileSync(`${Q}/${f}.out`, "\"closed\""); ws.close(); await wait(500); process.exit(0); }
      const here = await js("location.href"); if (!act[c.op]) throw new Error(`no command ${c.op}`); if (c.op !== "url" && c.op !== "shot" && !allowed(here)) throw new Error("this tab has left elevenlabs.io"); r = await act[c.op](c);
    } catch (e) { r = { error: e.message }; } fs.writeFileSync(`${Q}/${f}.out`, JSON.stringify(r ?? null));
  }
  await wait(120);
}
