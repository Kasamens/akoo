# Akoo scores: setup

When a learner finishes a lesson quiz or a placement test level, the site sends one anonymous row (`AkooStats.score()` in `shared/analytics.js`) to this small Google Apps Script (`Code.gs`). The script appends it to the **Akoo scores** sheet in akoobird's Drive. It's separate from the feedback script (`tools/feedback/`), so each keeps its own permissions: this one can only manage its spreadsheet, and the feedback one can only send email.

Nothing is sent until step 3 is done. To see the rows before then, add `?stats=debug` to any page URL. They're printed to the browser console instead.

## What a row holds
| Column | Example |
|---|---|
| Date (UTC), the day only | 2026-11-28 |
| Course | the two-letter course code: `de`, `fr`, `es` … |
| Test | `quiz` or `placement` |
| Lesson (quizzes) | `subjonctif` |
| Level (placement) | `A2` |
| Right, Total | 12, 15 |
| Result (placement) | `pass`, `top` or `start-<lesson>` |
| Missed | question numbers for a quiz (`1 4`), lesson ids for placement |
| Age | optional band: `under-16`, `16-24`, `25-34`, `35-54`, `55-plus`, or empty |

There is no ID, IP address, time of day or free text, so rows can't be linked to a person or to each other. The script drops anything else in the message.

## 1. Create the script (about 5 minutes)
1. Sign in to Google as **akoobird@gmail.com** and open <https://script.google.com>.
2. Click **New project** and name it **Akoo scores**.
3. Delete the sample code, then paste in the whole of `tools/scores/Code.gs`. Save.
4. Pick **setUp** in the function menu and click **Run**. Google asks for permission to manage spreadsheets; allow it. The log prints the sheet's link, and **Akoo scores** appears in Drive.

## 2. Deploy it as a web app
1. Click **Deploy → New deployment**. Under **Select type** (the gear icon), choose **Web app**.
2. Set **Execute as:** Me (akoobird@gmail.com), and **Who has access:** Anyone.
3. Click **Deploy** and copy the **Web app URL**. It ends in `/exec`.
4. Optional check: open that URL in a browser. You should see "Akoo scores receiver is running."

## 3. Switch it on
Paste the URL into `shared/analytics.js`:
```js
const SCORES = 'https://script.google.com/macros/s/…/exec';
```
Commit and push, or give the URL to Claude.

## Changing the script later
After editing `Code.gs`, go to **Deploy → Manage deployments → Edit (pencil icon) → Version: New version → Deploy**. Doing it this way keeps the same URL.

## Limits and privacy
- **Flood protection:** the script stops after 2,000 rows an hour across all visitors.
- **Opt-outs:** rows are never sent from localhost, automated browsers, with Global Privacy Control, or on a device opted out with `?nocount=1`.
- See `privacy/index.html`, which describes these results to learners.
