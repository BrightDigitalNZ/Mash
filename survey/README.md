# Crux validation survey

The 11-question survey that goes out with the prototype. Live at https://crux-survey.vercel.app (Vercel project `crux-survey`). Answers are written to the Google Sheet "Crux validation survey responses", one row per person.

## How it works

```
index.html, styles.css, app.js   the page: one question per screen, Crux brand
questions.js                     the questions, shared by the page and the server check
api/submit.js                    checks a submission, then asks the sheet to add a row
api/health.js                    says whether the sheet is reachable; writes nothing
lib/validate.js, lib/sheet.js    validation and the call to the sheet
google-apps-script.gs            the script that lives inside the Google Sheet
dev-server.js                    local stand-in for Vercel (npm run dev)
```

- The page keeps answers in the browser tab until the last screen, so Back and a refresh lose nothing.
- `api/submit.js` accepts only the exact option text from `questions.js`, whole numbers 1 to 5 for the scales, and a plausible email when "Yes" is chosen on question 10. Text that starts with `=`, `+`, `-` or `@` gets a leading space so the sheet cannot read it as a formula.
- The page shows "Thanks" only when the sheet confirmed the row. If the write fails, it says so and keeps the answers for another try.
- No name, IP address or device detail is read or stored. No analytics. Fonts are served from the site itself.
- The page is hidden from search engines (meta tag, header and robots.txt).

## Connecting the Google Sheet (one-off)

Two environment variables on the Vercel project connect the survey to the sheet:

| Variable | What |
| --- | --- |
| `SHEET_SECRET` | A long random string. The sheet script only accepts requests that carry it |
| `SHEET_WEBHOOK_URL` | The web app URL of the sheet script, ending in `/exec` |

Steps:

1. Open the sheet "Crux validation survey responses" in Google Sheets.
2. Extensions, then Apps Script. Delete what is in the editor and paste `google-apps-script.gs`, with `SECRET` set to the same value as `SHEET_SECRET`.
3. Deploy, New deployment, type Web app. Execute as: Me. Who has access: Anyone. Deploy, and approve the permission prompt.
4. Copy the Web app URL and save it as `SHEET_WEBHOOK_URL` for Production on the Vercel project, then redeploy.
5. Open https://crux-survey.vercel.app/api/health. It answers `{"ok":true,"sheet":true}` when everything is connected.

If the script is edited later, use Deploy, Manage deployments, edit, Version: New version. The URL stays the same.

## The sheet

- **Responses**: one row per submission. Columns A to N are the timestamp, the 11 answers, the "most I would pay" amount and the email.
- The question about the name Crux was added after the sheet's script was deployed, so its answer is stored at the start of the comments column (N) as `Name: Love it | ...`. To give it its own column, add `text_(a.q12)` to the row in `google-apps-script.gs` and redeploy the script as a new version.
- The question "If it wasn't called Crux, what would you call it?" (q13, added 1 December 2026) travels the same way, straight after the name answer: `Name: Not sure | Instead: Nudge | ...`. The Answers tab splits both back out into their own columns.
- **Summary**: the measures from the founders' survey document (singles only where it says so), next to the "encouraging" and "worrying" thresholds. The formulas match on option text, so if wording changes in `questions.js`, change the formulas too.

## Running it locally

```bash
npm run dev
```

Serves the survey on http://localhost:4174. Without the two environment variables, sending answers fails with the same message a visitor would see.

## Deploying

```bash
npx vercel deploy --prod
```

from this folder.
