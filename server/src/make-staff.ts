// Marks an existing account as a member of the team: `npm run make-staff -- +64211234567`.
// The person must have signed in to the app once already, so the account exists.
import { pool } from './db.js';
import { normalisePhone } from './util.js';

const phone = normalisePhone(process.argv[2] ?? '');
if (!phone) { console.error('Give the phone number in international form, like +64211234567'); process.exit(1); }
const out = await pool.query(`update people set role = 'staff' where phone = $1 returning first_name`, [phone]);
console.log(out.rowCount ? `${out.rows[0].first_name || 'That account'} is now staff.` : 'No account has that number. Sign in to the app with it first.');
await pool.end();
