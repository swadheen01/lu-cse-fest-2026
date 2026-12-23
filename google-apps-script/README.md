# Google Sheets registration backend — setup

Every registration form on the site posts to `/api/register`, which appends a row to a Google Sheet.
The registered-team lists on the site read from the same sheet through `/api/teams`.
The browser never sees the sheet URL or the secret.

```
Form → /api/register (Next.js server) → Apps Script Web App → Google Sheet (one tab per segment)
Team list ← /api/teams (Next.js server, cached 60 s) ← Apps Script Web App ← Google Sheet
```

## 1. Create the spreadsheet
1. Sign in to the Google account that should own the data (ideally a shared LUCC account).
2. Create a new Google Sheet, e.g. **LU CSE FEST 2027 — Registrations**.
   Tabs are created automatically per segment (`iupc`, `poster-presentation`, `fifa`, `efootball`, …) on the first registration.

## 2. Add the script
1. In the sheet: **Extensions → Apps Script**.
2. Delete the sample code, paste everything from [`Code.gs`](./Code.gs), and click **Save**.
3. **Project Settings (⚙) → Script properties → Add script property**
   - Property: `SHARED_SECRET`
   - Value: a long random string (e.g. run `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).

## 3. Deploy as a Web App
1. **Deploy → New deployment → ⚙ Select type → Web app**.
2. Description: `registrations v1`
   - **Execute as:** Me
   - **Who has access:** Anyone
3. Click **Deploy**, approve the permission prompts (Advanced → Go to project → Allow).
4. Copy the **Web app URL** (ends with `/exec`).

> "Anyone" is required so the website's server can call it without a Google login. Requests without the correct `SHARED_SECRET` are rejected, and the GET endpoint only returns Team ID, Team Name, Institution, Status and Submitted At — never phones or emails.

## 4. Connect the website
Create `.env.local` in the project root (see `.env.example`):

```
GOOGLE_SHEETS_WEBAPP_URL=https://script.google.com/macros/s/XXXXXXXX/exec
GOOGLE_SHEETS_SECRET=<same value as SHARED_SECRET>
```

Restart `npm run dev` (or set the same variables on your hosting provider and redeploy).

## 5. Test
1. Open `/register/iupc`, complete all 6 steps, submit.
2. A new `iupc` tab should appear in the sheet with the row.
3. Open `/iupc#teams` — the team appears within ~1 minute.

## Managing registrations in the sheet
- **Status column:** edit it directly (e.g. `Pre-Registered` → `Shortlisted` → `Payment Pending` → `Confirmed`, or `Rejected`). The public list shows it with colour-coding within ~1 minute.
- **Hide a team publicly:** delete its row (or move it to another tab).
- **Duplicates:** the script refuses a second registration with the same Team Name + Institution in the same segment.
- Don't rename the `Team ID`, `Team Name`, `Institution`, `Status` or `Submitted At` headers — the public list depends on them. Other columns can be reordered or added freely.

## One Google Sheet per segment
- **IUPC** stays where it is: tab `iupc` in this spreadsheet (with the hidden `_site_content` tab). Nothing about it changes.
- **Every other segment** gets its own spreadsheet file in the script owner's Google Drive, named
  `LU CSE FEST 2027 — <segment-slug> Registrations`. It is created on the segment's first registration,
  or when you click **Open Google Sheet** on that segment in Admin → Site Content → Segments.
- The file IDs are saved in **Project Settings → Script properties** as `SHEET_<slug>` (e.g. `SHEET_fifa`).
  To use a sheet you made yourself, put its ID there instead (the ID is the long part of the sheet URL).
- A segment that already has registrations in a tab of this spreadsheet keeps using that tab — no data is moved.
- After pasting the new `Code.gs`, run **`listSegmentSheets`** once (Run ▶). Google asks for permission to
  create spreadsheets — allow it. Then deploy a new version (see "Updating the script later").
- You can share a segment's file with that segment's coordinator only (Share button in the sheet).

## IUPC confirmation emails
After every IUPC pre-registration the script emails the team leader (Member 1) only — one email per team, to save the daily limit ("IUPC pre-registration successful — <team>").
It is sent from the Google account that owns the script, with the name **LU CSE FEST 2027** and replies going to the
contact email from Admin → Site Content. Slot / final-registration dates come from the saved site content.

The **Email Sent** column in the `iupc` tab shows what happened for each team:
`Sent <date>` · `Pending (daily email limit)` (goes out on a later run) · `Failed: …` · `No valid email`.
To send a team's email again, clear its cell and run `sendPendingIupcEmails`.

Daily limit (Google): regular Gmail account **100 recipients/day** (= 100 teams), Google Workspace **1,500/day** (= 1,500 teams).

Functions you can run from the editor (choose it in the toolbar, then **Run ▶**):
- `testIupcEmail` — sends a sample to your own address. Run it first: it also asks for the email permission.
- `sendPendingIupcEmails` — emails every team that has not had it yet (use once for teams registered before emails existed).
- `setupEmailTrigger` — runs `sendPendingIupcEmails` every hour, so teams held back by the daily limit get it automatically.

## IUPC final registration
- Goes to its own spreadsheet `LU CSE FEST 2027 — iupc-final Registrations` (Admin → Segments → IUPC → "Final registration sheet").
- The form loads the team's pre-registration (team name + university + team leader email must match) and the team
  can edit every field, so each row has the full, confirmed team details (coach, 3 members, T-shirts, Codeforces).
  `Pre-Registration Found` = `Yes`, or `No — check team name / university` if no pre-registration matches.
- The team leader (`Member 1 Email`) gets a "final registration received" email; result in the `Email Sent` column.
  `sendPendingIupcEmails` and the hourly trigger cover these rows too. Preview: run `testIupcFinalEmail`.
- Committee: verify the TrxID, then set `Status` (e.g. `Confirmed`).

## IUPC slot allocation emails (to coaches)

Emails each university how many slots it got and asks for its selected team names (by reply).
One email per **unique coach email** of that university's pre-registered teams; a team with no
coach email → its Member 1 (team leader). Slot counts come from Admin → Fest & IUPC → IUPC Slot
Allocation (Save & Publish first; it may stay unpublished on the website). Rejected teams are skipped.

1. In Code.gs set `SLOT_REPLY_BY` (e.g. `'27 December 2026'`), save.
2. Run **previewSlotEmails** — sends nothing; the log lists every email it would send, slot-list
   universities with no matching pre-registration (fix the spelling) and teams with no valid email.
3. Run **testSlotEmail** — a sample to your own inbox.
4. Run **sendSlotEmails**. Results go to the **Slot Emails** tab. Running it again only sends the
   missing ones (e.g. after the 100/day Gmail limit). Delete a row there to resend that one.

Running these by hand needs no new deployment.

## bKash numbers (one per 10 teams) and payment verification

- **Numbers:** Admin → Site Content → Fest & IUPC → "IUPC bKash Numbers" — one number per line,
  "Teams per number" (default 10). Save & Publish. When a team presses "Load my pre-registration"
  on the final registration page, the script gives it a number (first 10 teams → number 1, next 10
  → number 2, …; the same team always gets the same number) and writes it to the
  **bKash Assignments** tab of the `iupc-final` spreadsheet. Edit a cell there to move a team.
  On submit, `Paid To` is always the team's assigned number. The numbers are never sent to visitors.
- **Verify a payment (easiest):** Admin → Payments → pick your bKash number → find the TrxID in that
  bKash app's statement → check amount + sender → **Verify** (or Reject). The script writes
  `Confirmed` / `Rejected` in the Status column and the time in `Status Updated At`. Undo moves it back
  to `Payment Pending`. Admin → Teams can set any status for any sheet.
- **In the sheet itself:** the `iupc-final` Status column has a dropdown (Payment Pending / Confirmed /
  Rejected) with colours, and a TrxID used twice turns red. Run `setupPaymentSheet` once by hand to
  apply them to an existing sheet.
- Phone numbers and TrxIDs are now saved as text (rows saved earlier may show `1712345678` without
  the leading 0 — the admin panel and the final-registration loader add it back).

## Updating the script later
After editing `Code.gs`: **Deploy → Manage deployments → ✏ Edit → Version: New version → Deploy**. The URL stays the same.

## Without configuration
- `next dev`: submissions succeed but are **not stored** (a warning is logged in the terminal).
- Production: submissions return an error asking participants to contact the organisers — configure before opening registration.
