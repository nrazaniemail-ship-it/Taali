// index.html را به www کپی می‌کند و کتابخانه‌ها/فونت را برای کار آفلاین دانلود و محلی می‌کند.
const fs = require('fs'), path = require('path');
const www = path.join(__dirname, '..', 'www'), vend = path.join(www, 'vendor');
fs.mkdirSync(vend, { recursive: true });
let html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const get = async u => { const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0' } }); if (!r.ok) throw new Error(u + ' ' + r.status); return Buffer.from(await r.arrayBuffer()); };
(async () => {
  for (const [url, file] of [
    ['https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js', 'xlsx.full.min.js'],
    ['https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js', 'jszip.min.js']
  ]) { fs.writeFileSync(path.join(vend, file), await get(url)); html = html.split(url).join('vendor/' + file); }
  // فونت وزیرمتن: css گوگل را می‌خوانیم و فایل‌های woff2 را محلی می‌کنیم
  const g = 'https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;600;800&display=swap';
  let css = (await get(g)).toString('utf8'); let i = 0;
  for (const m of [...css.matchAll(/url\((https:[^)]+)\)/g)]) { const f = 'vazir' + (i++) + '.woff2'; fs.writeFileSync(path.join(vend, f), await get(m[1])); css = css.split(m[1]).join(f); }
  fs.writeFileSync(path.join(vend, 'vazir.css'), css);
  html = html.split(g).join('vendor/vazir.css');
  fs.writeFileSync(path.join(www, 'index.html'), html);
  console.log('www آماده شد');
})().catch(e => { console.error(e); process.exit(1); });
