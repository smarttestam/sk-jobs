// Opens public pages in a real browser (phone + laptop, Hindi + English, light + dark) and lists what is broken. Read-only: no login, no form is sent.
import {chromium} from 'playwright'; import fs from 'node:fs';
const BASE = process.env.BASE || 'https://selectionkey.com';
const PAGES = ['/', '/app', '/exams/', '/current-affairs/', '/articles', '/privacy-policy', '/refund-policy', '/about-us', '/contact-us'];
const V = [['मोबाइल', {viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true, deviceScaleFactor: 2}], ['लैपटॉप', {viewport: {width: 1366, height: 768}}]];
const list = []; let pages = 0; const b = await chromium.launch();
const jobs = []; for (const p of PAGES) for (const [vn, v] of V) for (const dark of p == '/' || p == '/app' ? [false, true] : [false]) jobs.push([p, vn, v, dark]);
async function one([p, vn, v, dark]){
  const c = await b.newContext({...v, locale: 'hi-IN', timezoneId: 'Asia/Kolkata', colorScheme: dark ? 'dark' : 'light'}), g = await c.newPage(), t = [], own = u => u.startsWith(BASE);
  g.on('pageerror', e => t.push('script error: ' + String(e.message).slice(0, 110)));
  g.on('response', r => { if (own(r.url()) && r.status() >= 400 && !/\/api\//.test(r.url())) t.push(r.status() + ' ' + new URL(r.url()).pathname.slice(0, 90)); });
  try {
    const r = await g.goto(BASE + p, {waitUntil: 'load', timeout: 45000}); if (!r || r.status() >= 400) t.push('पेज नहीं खुला (' + (r ? r.status() : 0) + ')'); await g.waitForTimeout(3500);
    for (let y = 0; y < 6; y++) { await g.evaluate(() => scrollBy(0, innerHeight)); await g.waitForTimeout(250); } await g.waitForTimeout(800);
    const q = await g.evaluate(() => ({ov: document.documentElement.scrollWidth - innerWidth, img: [...document.images].filter(i => i.complete && !i.naturalWidth && i.src && i.getClientRects().length).map(i => i.src.replace(location.origin, '')).slice(0, 4), len: document.body.innerText.trim().length}));
    if (q.ov > 3) t.push('पेज दाएँ-बाएँ खिसकता है (' + q.ov + 'px)'); q.img.forEach(x => t.push('चित्र नहीं खुला: ' + x.slice(0, 90))); if (q.len < 80) t.push('पेज लगभग खाली है');
  } catch (e) { t.push('पेज समय पर नहीं खुला'); }
  pages++; if (t.length) list.push({p, v: vn + (dark ? ', dark' : ''), t: [...new Set(t)].slice(0, 6)}); await c.close();
}
await Promise.all([0, 1, 2].map(async () => { while (jobs.length) await one(jobs.shift()); })); await b.close();
fs.writeFileSync(process.env.OUT || 'web.json', JSON.stringify({op: 'web', pages, list})); console.log('screens', pages, 'with trouble', list.length); if (process.env.SHOW) console.log(JSON.stringify(list, null, 1));
