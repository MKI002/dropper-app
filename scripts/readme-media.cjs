// Makes the pictures and clips the README shows (docs/readme), from the live demo's made-up data.
//   node scripts/readme-media.cjs            everything
//   node scripts/readme-media.cjs --stills   leave the two clips as they are
//   node scripts/readme-media.cjs --clips    only the two clips
// Needs Python 3 (to build the demo site), Node with Playwright and Chromium, and ffmpeg with
// libwebp for the clips. The layouts for the banner, the phone line-up and the claim diagram are
// the HTML files in docs/readme/src.
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SITE = path.join(ROOT, "_site");
const STATIC = path.join(ROOT, "dropper", "static");
const SRC = path.join(ROOT, "docs", "readme", "src");
const OUT = path.join(ROOT, "docs", "readme");
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), "dropper-readme-"));
const RAW = path.join(WORK, "raw");
const PAD = 20; // room around a card, in CSS pixels

// The built site is handed to the browser straight from disk under made-up addresses, so no
// server has to run: the demo under one, the layout pages with their raw pictures under another.
const DEMO = "https://dropper.invalid/demo/";
const LAYOUT = "https://layout.invalid/";
function serve(root, extra = {}) {
  return (route) => {
    const rel = decodeURIComponent(new URL(route.request().url()).pathname);
    for (const [prefix, dir] of Object.entries(extra)) {
      if (rel.startsWith(prefix)) return route.fulfill({ path: path.join(dir, rel.slice(prefix.length)) });
    }
    let file = path.join(root, rel);
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: "" });
    return route.fulfill({ path: file });
  };
}

// The demo's own "this is a demo" bar would sit on top of every picture.
const NO_BAR = ".demo-bar{display:none!important}";
// The banner about the one refused claim is left out where the picture is about something else.
const NO_ALERT = ".banners{display:none!important}";
// A drawn pointer, since a headless browser has none: a ring that shrinks while pressed.
const POINTER = () => {
  const make = () => {
    const c = document.createElement("div");
    c.style.cssText = "position:fixed;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(245,245,247,.22);border:1.5px solid rgba(245,245,247,.85);z-index:99999;pointer-events:none;transform:translate(-50px,-50px);transition:width .12s,height .12s,margin .12s,background .12s";
    document.body.appendChild(c);
    addEventListener("mousemove", (e) => { c.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, true);
    addEventListener("mousedown", () => { c.style.width = c.style.height = "15px"; c.style.margin = "-7.5px 0 0 -7.5px"; c.style.background = "rgba(179,140,255,.7)"; }, true);
    addEventListener("mouseup", () => { c.style.width = c.style.height = "22px"; c.style.margin = "-11px 0 0 -11px"; c.style.background = "rgba(245,245,247,.22)"; }, true);
  };
  if (document.body) make(); else document.addEventListener("DOMContentLoaded", make);
};

async function open(browser, { width, height, scale = 2, mobile = false, pointer = false, alert = true }) {
  const ctx = await browser.newContext({
    viewport: { width, height }, deviceScaleFactor: scale, locale: "en-GB", isMobile: mobile, hasTouch: mobile,
  });
  await ctx.addInitScript((css) => {
    const add = () => { const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s); };
    if (document.head) add(); else document.addEventListener("DOMContentLoaded", add);
  }, NO_BAR + (alert ? "" : NO_ALERT));
  if (pointer) await ctx.addInitScript(POINTER);
  await ctx.route("https://dropper.invalid/**", serve(SITE));
  const page = await ctx.newPage();
  await page.goto(DEMO);
  await page.waitForSelector(".now-media img");
  await page.waitForTimeout(2500);
  const go = async (name, wait = 1600) => { await page.evaluate((n) => { location.hash = n; scrollTo(0, 0); }, name); await page.waitForTimeout(wait); };
  return { ctx, page, go };
}

// One or more cards with a little of the page around them.
async function clip(page, name, selectors, { maxHeight } = {}) {
  const box = await page.evaluate((sels) => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const s of sels) {
      const el = document.querySelector(s);
      if (!el) throw new Error("nothing matches " + s);
      const b = el.getBoundingClientRect();
      x0 = Math.min(x0, b.left); y0 = Math.min(y0, b.top + scrollY); x1 = Math.max(x1, b.right); y1 = Math.max(y1, b.bottom + scrollY);
    }
    return { x0, y0, x1, y1 };
  }, selectors);
  const width = Math.round(box.x1 - box.x0 + 2 * PAD);
  const height = Math.round(Math.min(box.y1 - box.y0 + 2 * PAD, maxHeight || 1e9));
  await page.screenshot({ path: path.join(RAW, name + ".png"), fullPage: true, clip: { x: Math.round(box.x0 - PAD), y: Math.round(box.y0 - PAD), width, height } });
  return { width, height };
}

async function stills(browser) {
  // The window in the banner.
  let s = await open(browser, { width: 1280, height: 800, alert: false });
  await s.page.screenshot({ path: path.join(RAW, "window-overview.png") });
  await s.ctx.close();

  // Card crops. Each entry: page, name, cards, and how the panel is cut.
  s = await open(browser, { width: 1280, height: 1400 });
  const sizes = {};
  await s.go("drops");
  sizes.drops = await clip(s.page, "drops", [".drops-grid article:nth-child(1)", ".drops-grid article:nth-child(2)", ".drops-grid article:nth-child(3)"]);
  sizes.history = await clip(s.page, "history", ["main > .grid.cols-12"], { maxHeight: 520 });
  await s.go("campaigns");
  sizes.campaigns = await clip(s.page, "campaigns", [".camp-grid article:nth-child(1)", ".camp-grid article:nth-child(2)"]);
  await s.go("channels");
  sizes.channels = await clip(s.page, "channels", [".ch-table-wrap"], { maxHeight: 560 });
  await s.go("stats");
  sizes.stats = await clip(s.page, "stats", ["main > .grid.kpis", "main > section.card"]);
  await s.go("settings");
  sizes.priority = await clip(s.page, "priority", [".settings-col:nth-child(1) section:nth-child(3)", ".settings-col:nth-child(1) section:nth-child(4)"]);
  const hook = s.page.locator(".settings-col:nth-child(2) section:nth-child(2) input").first();
  await hook.fill("https://discord.com/api/webhooks/000000/example"); // made up, so the switches light up
  await hook.blur();
  await s.page.waitForTimeout(1200);
  sizes.notify = await clip(s.page, "notify", [".settings-col:nth-child(2) section:nth-child(2)"]);
  await s.ctx.close();

  // Three phones.
  s = await open(browser, { width: 390, height: 844, scale: 3, mobile: true, alert: false });
  await s.page.screenshot({ path: path.join(RAW, "phone-overview.png") });
  await s.go("drops");
  await s.page.screenshot({ path: path.join(RAW, "phone-drops.png") });
  await s.go("campaigns");
  await s.page.screenshot({ path: path.join(RAW, "phone-campaigns.png") });
  await s.ctx.close();

  // Lay everything out.
  const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 2 });
  await ctx.route(LAYOUT + "**", serve(SRC, { "/raw/": RAW, "/fonts/": path.join(STATIC, "fonts"), "/logo.svg": path.join(STATIC, "img", "logo.svg") }));
  const page = await ctx.newPage();
  const lay = async (file, out, scale2 = true) => {
    await page.goto(LAYOUT + file);
    await page.waitForLoadState("networkidle");
    await page.evaluate(() => document.fonts.ready);
    await page.locator("#c").screenshot({ path: path.join(OUT, out), omitBackground: true, scale: scale2 ? "device" : "css" });
  };
  await lay("hero.html", "hero.png");
  await lay("phones.html", "phones.png");
  await lay("claim.html", "claim.png");
  await lay("social.html", "social-preview.png", false);
  const fades = { history: 1, channels: 1 };
  for (const [name, size] of Object.entries(sizes)) {
    await lay(`panel.html?src=${name}&w=${size.width}${fades[name] ? "&fade=1" : ""}`, name + ".png");
  }
  await ctx.close();
}

// The clips are filmed at twice the size of the window, frame by frame, and stored as animated
// WebP. A screen recording at normal size turned into a GIF came out blurry and speckled: a GIF
// holds 256 colours and has to fake the rest with dots. WebP keeps every colour.
const FILM = 2; // device pixels per CSS pixel while filming
const CLIP_WIDTH = 1760; // the README column is about 880 wide, so this is sharp on a 2x screen
const CLIP_FPS = 20;

// Chromium only hands out frames at the real screen density, not at an emulated one, so the
// browser that films is started with that density and its pages are opened without one.
function filmBrowser() {
  return chromium.launch({ args: [`--force-device-scale-factor=${FILM}`] });
}

async function film(page, { width, height }) {
  const dir = fs.mkdtempSync(path.join(WORK, "frames-"));
  const frames = [];
  const cdp = await page.context().newCDPSession(page);
  cdp.on("Page.screencastFrame", (e) => {
    const file = path.join(dir, String(frames.length).padStart(5, "0") + ".jpg");
    fs.writeFileSync(file, Buffer.from(e.data, "base64"));
    frames.push({ file, at: e.metadata.timestamp });
    cdp.send("Page.screencastFrameAck", { sessionId: e.sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 95, everyNthFrame: 1, maxWidth: width * FILM, maxHeight: height * FILM });
  return async () => {
    await page.waitForTimeout(150);
    await cdp.send("Page.stopScreencast");
    return frames;
  };
}

// Frames arrive only when the page changes, each with its own time, so ffmpeg is told how long
// every one stays up and evens them out to a steady rate.
function webp(frames, out, { crop, quality = 90 } = {}) {
  const list = path.join(path.dirname(frames[0].file), "list.txt");
  const lines = ["ffconcat version 1.0"];
  frames.forEach((f, i) => {
    const next = frames[i + 1];
    lines.push(`file '${f.file}'`, `duration ${(next ? Math.max(next.at - f.at, 0.001) : 1.2).toFixed(4)}`);
  });
  lines.push(`file '${frames[frames.length - 1].file}'`);
  fs.writeFileSync(list, lines.join("\n") + "\n");
  const cut = crop ? `crop=${crop.w}:${crop.h}:${crop.x}:${crop.y},` : "";
  const filter = `${cut}fps=${CLIP_FPS},scale=${CLIP_WIDTH}:-2:flags=lanczos`;
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-vf", filter,
    "-c:v", "libwebp_anim", "-lossless", "0", "-q:v", String(quality), "-compression_level", "6", "-loop", "0", path.join(OUT, out)]);
}

async function clips() {
  const browser = await filmBrowser();
  const size = { width: 1280, height: 800 };

  // A walk through the pages.
  let s = await open(browser, { ...size, scale: undefined, pointer: true });
  const { page } = s;
  const nav = async (key, after) => {
    const b = await page.locator(`nav a[data-key="${key}"]`).first().boundingBox();
    await page.mouse.move(b.x + 60, b.y + b.height / 2, { steps: 18 });
    await page.mouse.down(); await page.waitForTimeout(90); await page.mouse.up();
    await page.waitForTimeout(after);
  };
  await page.mouse.move(700, 420);
  let stop = await film(page, size);
  await page.mouse.move(980, 330, { steps: 30 });
  await page.waitForTimeout(1500);
  await nav("drops", 1300);
  await page.mouse.move(760, 330, { steps: 20 });
  await page.waitForTimeout(1500);
  await nav("campaigns", 1100);
  await page.mouse.move(520, 600, { steps: 20 });
  await page.mouse.wheel(0, 380);
  await page.waitForTimeout(1500);
  await nav("channels", 2300);
  await nav("stats", 1200);
  await page.mouse.move(760, 520, { steps: 25 });
  await page.waitForTimeout(1300);
  await nav("overview", 1800);
  webp(await stop(), "tour.webp");
  await s.ctx.close();

  // The moment a drop is claimed: wait until the one being watched is nearly done, then film
  // the ring closing and the note that it was collected. The window is kept low so that note,
  // which sits in the bottom right corner, lands just under the two cards.
  const low = { width: 1280, height: 610 };
  s = await open(browser, { ...low, scale: undefined, alert: false });
  const percent = () => s.page.evaluate(() => parseInt((document.querySelector(".drop-card").innerText.match(/(\d+)\s*%/) || [0, 0])[1], 10));
  for (let i = 0; i < 200 && (await percent()) < 94; i++) await s.page.waitForTimeout(500);
  stop = await film(s.page, low);
  await s.page.waitForSelector("#toasts .toast", { timeout: 60000 });
  await s.page.waitForTimeout(4200);
  const frames = await stop();
  const box = await s.page.evaluate(() => { const b = document.querySelector("main > .grid.cols-12").getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; });
  await s.ctx.close();
  const even = (n) => 2 * Math.round(n / 2);
  webp(frames, "claim.webp", { crop: { x: even((box.x - 20) * FILM), y: even((box.y - 20) * FILM), w: even((box.w + 40) * FILM), h: even((low.height - (box.y - 20)) * FILM) } });
  await browser.close();
}

(async () => {
  execFileSync("python3", [path.join(ROOT, "site", "build.py")], { stdio: "inherit" });
  fs.mkdirSync(RAW, { recursive: true });
  if (!process.argv.includes("--clips")) {
    const browser = await chromium.launch();
    await stills(browser);
    await browser.close();
  }
  if (!process.argv.includes("--stills")) await clips();
  fs.rmSync(WORK, { recursive: true, force: true });
  console.log("wrote " + OUT);
})().catch((e) => { console.error(e); process.exit(1); });
