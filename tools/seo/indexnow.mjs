// Tells Bing, Yandex, Naver & co. (IndexNow) which public pages of selectionkey.com exist. 9,000 a day, newest first, then round again. Google does not use it.
const KEY = 'f8764dcc60c5caea403b01034ff9872b', HOST = 'selectionkey.com', DAY = Math.floor(Date.now() / 864e5), N = 9000;
const get = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r.text(); }, locs = t => [...t.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const main = locs(await get('https://' + HOST + '/sitemap.xml')); let q = []; for (const f of locs(await get('https://' + HOST + '/sitemap-q.xml'))) q.push(...locs(await get(f)));
q = q.filter(u => u.startsWith('https://' + HOST + '/q/')); const at = (DAY * N) % Math.max(1, q.length), urlList = [...new Set([...main, ...q.slice(at, at + N)])];
const r = await fetch('https://api.indexnow.org/indexnow', {method: 'POST', headers: {'Content-Type': 'application/json; charset=utf-8'}, body: JSON.stringify({host: HOST, key: KEY, keyLocation: 'https://' + HOST + '/' + KEY + '.txt', urlList})});
console.log('pages', q.length, 'sent', urlList.length, 'answer', r.status); if (r.status >= 400) console.log('not accepted today, tomorrow again');
