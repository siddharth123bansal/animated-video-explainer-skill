// Bundle once, then render many frames in parallel: node checks/stills.mjs <outDir> <frame,frame,...> [scale] [composition]
import { bundle } from "@remotion/bundler"; import { openBrowser, renderStill, selectComposition } from "@remotion/renderer"; import fs from "node:fs";
const [dir, list, scale = "0.4", id = "Video"] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
const mode = { chromeMode: "headless-shell" }, serveUrl = await bundle({ entryPoint: "src/index.ts" }), b = await openBrowser("chrome", mode);
const composition = await selectComposition({ serveUrl, id, puppeteerInstance: b, ...mode }), q = list.split(",").map(Number).filter((n) => n < composition.durationInFrames);
await Promise.all(Array.from({ length: 4 }, async () => { while (q.length) { const frame = q.shift(); await renderStill({ serveUrl, composition, frame, output: `${dir}/${id === "Video" ? String(frame).padStart(5, "0") : id}.jpeg`, imageFormat: "jpeg", scale: +scale, puppeteerInstance: b, ...mode }); } }));
await b.close({ silent: true }); process.exit(0);
