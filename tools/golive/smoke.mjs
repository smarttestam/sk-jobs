// Read-only production smoke test (Selection Key go-live 2026-12-13). Sends no OTP, writes nothing.
// usage: node tools/golive/smoke.mjs https://selectionkey.com [https://smart-test-4l0.pages.dev]
const bases = process.argv.slice(2).length ? process.argv.slice(2) : ['https://selectionkey.com', 'https://smart-test-4l0.pages.dev'];
const TID = 'bk-fp-aeje2025-rssb-jen-civil-diploma-2025-02-11';
const checks = [
  ['home', '/', {}, r => r.status == 200],
  ['app', '/app', {}, r => r.status == 200],
  ['admin', '/admin', {}, r => r.status == 200],
  ['boot', '/api/boot', {}, r => r.status == 200],
  ['content.json', '/content.json', {}, r => r.status == 200],
  ['tests index', '/tests/index.json', {}, r => r.status == 200],
  ['engg catalogue', '/tests/m/engg.json', {}, r => r.status == 200],
  ['tq no token (expects 401)', '/api/tq?id=' + TID, {}, r => r.status == 401],
  ['tq APK-like Origin:null no token (expects 401)', '/api/tq?id=' + TID, {Origin: 'null'}, r => r.status == 401],
  ['qtr GET (ready or NOT_READY json)', '/api/qtr?id=' + TID + '&l=bn', {}, r => r.status == 200],
  ['daily plan data', '/plan.json', {}, r => r.status == 200 || r.status == 404],
  ['school.js', '/school.js', {}, r => r.status == 200],
  ['seg.js', '/seg.js', {}, r => r.status == 200],
  ['SSC JE 2026 in engg catalogue', '/tests/m/engg.json', {}, r => r.status == 200],
  ['SSC JE 2026 SVG figure', '/pyq-svg/sscje26/0037ada3b4f8d50f.svg', {}, r => r.status == 200 && /svg/.test(r.headers.get('content-type') || '')],
  ['bank paper figure (packed)', '/pyq-svg/jp/bk-fp-ibps-po19b-51.svg', {}, r => r.status == 200 && /svg/.test(r.headers.get('content-type') || '')],
  // Step 1 locks (each would cost nothing even if unlocked: bad input / read only)
  ['edu-gen status without token (expects 403)', '/api/edu-gen', {}, r => r.status == 403],
  ['edu-gen POST without token (expects 403)', '/api/edu-gen', {}, r => r.status == 403, '{"cls":"x"}'],
  ['yt-autorun GET (not run)', '/api/yt-autorun', {}, r => r.status == 200 || r.status == 405],
  ['qtr POST bad id (expects 400)', '/api/qtr', {}, r => r.status == 400, '{"id":"!","l":"bn"}'],
];
const out = {at: new Date().toISOString(), results: []};
for (const b of bases) for (const [name, path, h, ok, body] of checks) {
  const t0 = Date.now(); let r, st = 0, pass = false, err = '';
  try { r = await fetch(b + path, {method: body ? 'POST' : 'GET', body, headers: {'User-Agent': 'SK-smoke/1', ...(body ? {'Content-Type': 'application/json'} : {}), ...h}, redirect: 'follow'}); st = r.status; pass = ok(r); await r.arrayBuffer(); } catch (e) { err = String(e && e.message || e); }
  out.results.push({base: b, name, path, status: st, ok: pass, ms: Date.now() - t0, err});
}
out.pass = out.results.every(x => x.ok);
console.log(JSON.stringify(out, null, 1));
process.exit(out.pass ? 0 : 1);
