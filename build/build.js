// 앱 목록(apps.json)을 만들고 게시할 폴더(_site)를 준비합니다.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const src = path.resolve(process.argv[2] || '.'), out = path.resolve(process.argv[3] || '_site');

const { inject, appName } = require(path.join(src, 'shim.js'));
// 교사 페이지에서 정한 앱 이름
let names = {};
try { names = JSON.parse(fs.readFileSync(path.join(src, 'apps', 'names.json'), 'utf8')); } catch (e) {}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of ['index.html', 'teacher.html', 'config.js', 'shim.js']) fs.copyFileSync(path.join(src, f), path.join(out, f));

const apps = [];
for (let c = 1; c <= 6; c++) {
  const dir = path.join(src, 'apps', String(c));
  if (!fs.existsSync(dir)) continue;
  fs.mkdirSync(path.join(out, 'apps', String(c)), { recursive: true });
  for (const file of fs.readdirSync(dir).sort()) {
    if (!/\.html?$/i.test(file)) continue;
    const raw = fs.readFileSync(path.join(dir, file));
    const html = raw.toString('utf8');
    fs.writeFileSync(path.join(out, 'apps', String(c), file), inject(html));
    apps.push({
      c, file,
      name: names[c + '/' + file.normalize('NFC')] || appName(file),
      v: crypto.createHash('sha1').update(raw).digest('hex').slice(0, 8)
    });
  }
}
fs.writeFileSync(path.join(out, 'apps.json'), JSON.stringify({ built: new Date().toISOString(), apps }));
console.log('앱 ' + apps.length + '개');
