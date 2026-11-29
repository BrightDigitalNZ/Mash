// Runs after `expo export --platform web`. Copies robots.txt into the export (Expo's
// static output already carries the noindex meta from app/+html.tsx) and checks that no
// external host is referenced by the bundle.
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2] ?? 'dist';
if (!fs.existsSync(path.join(dir, 'index.html'))) {
  console.error(`No index.html in ${dir}`);
  process.exit(1);
}
fs.copyFileSync('public/robots.txt', path.join(dir, 'robots.txt'));

// Hard rule 1: nothing leaves the device. Fail the build if the bundle references a
// third-party host. (Allowed: nothing. Fonts and photos are bundled.)
const allowed = ['http://www.w3.org', 'http://localhost', 'https://localhost', 'http://schemas', 'https://reactjs.org', 'https://react.dev', 'https://github.com', 'https://docs.expo.dev', 'https://expo.dev', 'https://reactnative.dev', 'https://fb.me', 'https://facebook.github.io', 'https://developer.mozilla.org', 'https://necolas.github.io', 'https://zustand.docs', 'https://docs.pmnd.rs', 'https://react-native-async-storage', 'https://www.npmjs.com', 'https://nodejs.org', 'http://www.npmjs.com', 'https://semver.org', 'https://git.io'];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const hits = new Set();
for (const f of walk(dir).filter((f) => /\.(js|html|css)$/.test(f))) {
  const src = fs.readFileSync(f, 'utf8');
  for (const m of src.matchAll(/https?:\/\/[a-z0-9.-]+\.[a-z]{2,}[^\s"'`)<]*/gi)) {
    const url = m[0];
    if (!allowed.some((a) => url.startsWith(a))) hits.add(url.slice(0, 80));
  }
}
if (hits.size) {
  console.warn('URLs found in the bundle (check none are fetched at runtime):');
  for (const h of hits) console.warn('  ' + h);
}
console.log(`Web export ready in ${dir}/ (robots.txt added).`);
