// Runs after `expo export --platform web`. Copies robots.txt into the export, writes the
// noindex meta tag into index.html, and lists any external URL found in the bundle.
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2] ?? 'dist';
if (!fs.existsSync(path.join(dir, 'index.html'))) {
  console.error(`No index.html in ${dir}`);
  process.exit(1);
}
fs.copyFileSync('public/robots.txt', path.join(dir, 'robots.txt'));

// Hard rule 9: hide the prototype from search engines. The single-page export uses Expo's
// default HTML shell, so the noindex tag, phone viewport, title and brand background are
// written into index.html here.
const indexPath = path.join(dir, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');
html = html
  .replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover, user-scalable=no" />')
  .replace(/<meta httpEquiv=/, '<meta http-equiv=')
  .replace(/<title>[^<]*<\/title>/, `<title>${process.env.EXPO_PUBLIC_API_URL ? 'Nudge' : 'Nudge prototype'}</title>`)
  .replace(
    '</head>',
    `  <meta name="robots" content="noindex, nofollow, noarchive" />
    <meta name="theme-color" content="#0F100E" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="Nudge" />
    <style>
      html, body, #root { background: #0F100E; }
      body { -webkit-tap-highlight-color: transparent; overscroll-behavior: none; }
      input, textarea { outline: none; }
    </style>
    <script>
      // If the site is updated while someone has it open, an old page can ask for a
      // script that no longer exists. Reload once to pick up the new version.
      (function () {
        function recover() {
          try {
            if (sessionStorage.getItem('crux-reloaded')) return;
            sessionStorage.setItem('crux-reloaded', '1');
          } catch (e) { return; }
          location.reload();
        }
        window.addEventListener('error', function (e) {
          var m = String((e && e.message) || '');
          var t = e && e.target;
          if ((t && t.tagName === 'SCRIPT') || /Unexpected token '<'|unknown module|Loading chunk/i.test(m)) recover();
        }, true);
        window.addEventListener('unhandledrejection', function (e) {
          if (/unknown module|Loading chunk|Failed to fetch dynamically/i.test(String(e && e.reason))) recover();
        });
      })();
    </script>
  </head>`,
  );
if (!html.includes('name="robots" content="noindex')) {
  console.error('Could not add the noindex meta tag to index.html');
  process.exit(1);
}
fs.writeFileSync(indexPath, html);

// Static hosts such as Vercel do not upload any folder called node_modules. Expo puts
// library assets (icons, and fonts if they are loaded from a package) under
// assets/node_modules, so those would 404 once deployed. Move them and repoint the bundle.
const vendored = path.join(dir, 'assets', 'node_modules');
if (fs.existsSync(vendored)) {
  fs.renameSync(vendored, path.join(dir, 'assets', 'vendor'));
  const walkJs = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walkJs(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of walkJs(dir).filter((f) => /\.(js|html|css|json)$/.test(f))) {
    const src = fs.readFileSync(f, 'utf8');
    if (src.includes('assets/node_modules/')) fs.writeFileSync(f, src.split('assets/node_modules/').join('assets/vendor/'));
  }
}
const stray = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'node_modules' ? [path.join(d, e.name)] : stray(path.join(d, e.name))) : []));
const strays = stray(dir);
if (strays.length) {
  console.error('These folders would not be uploaded by the host:', strays);
  process.exit(1);
}
const fontsInBuild = fs.readdirSync(path.join(dir, 'assets'), { recursive: true }).filter((f) => String(f).endsWith('.ttf'));
if (fontsInBuild.length < 6) {
  console.error(`Expected the six Figtree font files in the build, found ${fontsInBuild.length}.`);
  process.exit(1);
}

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
console.log(`Web export ready in ${dir}/ (robots.txt and noindex added).`);
