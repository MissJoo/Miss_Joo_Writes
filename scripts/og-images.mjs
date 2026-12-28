// Makes a 1200x630 social preview image for every essay that doesn't have one yet:
// the essay's quote on burgundy, its topic, title and date on ivory. Images go to public/og/<slug>.jpg.
// Runs at the start of every build, so a new essay gets its image automatically. Pass --force to redo all.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "puppeteer";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public", "og");
const fonts = pathToFileURL(path.join(root, "scripts", "og-fonts")).href;
const force = process.argv.includes("--force");

const str = (block, key) => {
  const m = block.match(new RegExp(`\\b${key}: "((?:[^"\\\\]|\\\\.)*)"`));
  return m ? JSON.parse(`"${m[1]}"`) : "";
};
const pillarNames = {};
for (const b of fs.readFileSync(path.join(root, "src/data/pillars.ts"), "utf8").split(/\n\s*\{/).slice(1)) {
  const slug = str(b, "slug");
  if (slug) pillarNames[slug] = str(b, "navLabel") || str(b, "name");
}
const postsSrc = fs.readFileSync(path.join(root, "src/data/posts.ts"), "utf8");
const posts = postsSrc.split(/\n\s*slug: /).slice(1).map((b) => {
  const block = `slug: ${b}`;
  return { slug: str(block, "slug"), title: str(block, "title"), date: str(block, "date"), pillar: str(block, "pillar"), quote: str(block, "quote") || str(block, "hook") };
}).filter((p) => p.slug && p.title);

const todo = posts.filter((p) => force || !fs.existsSync(path.join(outDir, `${p.slug}.jpg`)));
if (!todo.length) { console.log("og-images: all essays already have a preview image"); process.exit(0); }
fs.mkdirSync(outDir, { recursive: true });

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const nice = (s) => s.replace(/'/g, "\u2019");
const page = (p) => `<!doctype html><html><head><style>
@font-face{font-family:CG;src:url('${fonts}/CormorantGaramond.ttf');font-weight:300 700}
@font-face{font-family:CG;font-style:italic;src:url('${fonts}/CormorantGaramond-Italic.ttf');font-weight:300 700}
@font-face{font-family:IN;src:url('${fonts}/Inter.ttf');font-weight:100 900}
*{margin:0;padding:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden}
.lab{font-family:IN;font-weight:600;letter-spacing:4px;text-transform:uppercase}#q,#t{overflow:hidden}
</style></head><body><div style="width:1200px;height:630px;display:flex">
<div style="width:700px;background:#5C0F1E;padding:76px 72px 64px 84px;display:flex;flex-direction:column">
 <div style="font-family:CG;font-size:120px;line-height:.6;color:#D4AB5E;height:46px">&ldquo;</div>
 <div id=q style="font-family:CG;font-style:italic;font-size:60px;line-height:1.17;color:#F7EFE4;flex:1;display:flex;align-items:center"><div id=qi>${esc(nice(p.quote))}</div></div>
 <div class=lab style="color:#DEBA74;font-size:13px;margin-top:18px">Miss Joo Writes</div>
</div>
<div style="width:500px;background:#F7F0E6;padding:76px 56px 64px 56px;display:flex;flex-direction:column">
 <div class=lab style="color:#6E1423;font-size:12px">${esc(pillarNames[p.pillar] || "Essay")}</div>
 <div style="width:48px;height:2px;background:#B8944F;margin:26px 0"></div>
 <div id=t style="font-family:CG;font-weight:500;font-size:44px;line-height:1.1;color:#3B0A14;flex:1"><div id=ti>${esc(nice(p.title))}</div></div>
 <div class=lab style="color:#705048;font-size:11px">${esc(p.date)}</div>
</div></div><script>
function fit(b,i,min){let s=parseFloat(getComputedStyle(b).fontSize);while(i.scrollHeight>b.clientHeight&&s>min){s-=1;b.style.fontSize=s+'px'}}
document.fonts.ready.then(()=>{fit(q,qi,30);fit(t,ti,26);document.body.dataset.done=1});
</script></body></html>`;

const browser = await puppeteer.launch({
  executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
  args: ["--no-sandbox", "--allow-file-access-from-files"],
});
const tab = await browser.newPage();
await tab.setViewport({ width: 1200, height: 630 });
const tmp = path.join(outDir, ".render.html");
for (const p of todo) {
  fs.writeFileSync(tmp, page(p));
  await tab.goto(pathToFileURL(tmp).href);
  await tab.waitForSelector("body[data-done]");
  await tab.screenshot({ path: path.join(outDir, `${p.slug}.jpg`), type: "jpeg", quality: 85 });
}
fs.rmSync(tmp);
await browser.close();
console.log(`og-images: made ${todo.length} preview image(s)`);
