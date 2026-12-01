// Writes the privacy policy and terms as Markdown in docs/, for a lawyer to mark up.
// The app shows the same text from src/legal/*.json. Run: node scripts/gen-legal-docs.mjs
import fs from 'node:fs';

const config = fs.readFileSync('config.ts', 'utf8');
const pick = (re, fallback) => (config.match(re) || [])[1] ?? fallback;
const values = {
  app: pick(/APP_NAME = '([^']*)'/, 'Crux'),
  price: pick(/export const PRICE_LABEL = '([^']*)'/, '$49'),
  regular: pick(/REGULAR_PRICE_LABEL = '([^']*)'/, '$99'),
  launch: pick(/LAUNCH_MEMBERS = (\d+)/, '100'),
  company: pick(/company: '([^']*)'/, '[company legal name]'),
  address: pick(/address: '([^']*)'/, '[registered address]'),
  email: pick(/email: '([^']*)'/, '[contact email address]'),
  officer: pick(/privacyOfficer: '([^']*)'/, '[privacy officer]'),
};
const fill = (t) => t.replace(/\{(app|price|regular|launch|company|address|email|officer)\}/g, (_, k) => values[k]);

for (const [name, out] of [['privacy', 'docs/privacy-policy.md'], ['terms', 'docs/terms-of-use.md']]) {
  const doc = JSON.parse(fs.readFileSync(`src/legal/${name}.json`, 'utf8'));
  const lines = [`# ${values.app}: ${doc.title.toLowerCase()}`, '', `**${doc.status}**`, '', `Last updated ${doc.updated}.`, '', fill(doc.intro), ''];
  for (const s of doc.sections) {
    lines.push(`## ${fill(s.heading)}`, '');
    for (const b of s.blocks) {
      if (b.p) lines.push(fill(b.p), '');
      else lines.push(...b.list.map((i) => `- ${fill(i)}`), '');
    }
  }
  fs.writeFileSync(out, lines.join('\n'));
  console.log('wrote', out);
}
