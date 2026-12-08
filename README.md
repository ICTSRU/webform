# Website Domain Migration — Information Request · v2.2

**Web app:** https://script.google.com/a/macros/sr.edu.sa/s/AKfycbwxhWA899lwyl6me2gFXJEp6VNNlhcpTrbANlbwRezD0durO0Ox5CVF7f3yK7vfHq7l/exec
**طلب معلومات نقل الموقع الإلكتروني إلى النطاق الرسمي sr.edu.sa** · Form code `SRU-ICTD-DNS-MIG-01`

A short, plain-language version of the request to move the SRU website from `new.sr.edu.sa` to `sr.edu.sa`,
built as a Google Apps Script web app with a Google Sheet behind it.

| Feature | How it works |
|---|---|
| Save | **Save draft** / **Submit** write to the Google Sheet and return a reference number (`DNSMIG-2026-0001`). **Open** reloads any saved request. |
| Submit | Checks the required fields, saves the request as **Submitted**, then e-mails the summary with the PDF attached to the **signed-in person**, copying itoc@sr.edu.sa, m.elmahdy, nabounar, f.alaieri and n.nawaz (@sr.edu.sa). Submitting an already-submitted request again sends an "Updated:" e-mail. Edit the copy list in `SUBMIT_NOTIFY_CC` in `Code.gs`. |
| Print | **Print / PDF** prints an A4 version (toolbar and buttons hidden, long answers expanded). Choose "Save as PDF" to get a file. |
| Email | **Email** saves the form, then sends an HTML summary with a **PDF attached** (default CC: itoc@sr.edu.sa). The PDF is also kept in Drive. |
| Uploads | The SSL certificate (public certificate only; private keys are refused) and one supporting document (≤ 10 MB each), stored in Drive under the request's reference. |
| Access | Only the people listed in the **Users** tab (Active = Yes) can open it. Everyone else sees an "Access restricted" page. Every visit, allowed or refused, is logged to **AccessLog** (date, time, email). |
| Contact details | Filled in automatically for the signed-in person (name, department, email, phone) from the Users tab, then the university directory, then contacts. Anything found is saved back to the Users tab, where you can correct it. |

## Automatic updates (v1.9)

Edit the files in **`apps-script/`** on GitHub → commit → GitHub Actions pushes them to Apps Script and publishes a new version on the **same /exec link**. One-time setup: see **AUTODEPLOY.md**. After that, do not edit code in the Apps Script editor (the next push replaces it).

## Files (in `apps-script/`)

| File | Purpose |
|---|---|
| `Logos.gs` | SRU, ICTD and ITOC logos, plus the NCA, CST and SDAIA logos (supplied by ICTD, v2.0) for the Regulatory references strip, embedded as images, so they always show (no dependency on GitHub Pages). |
| `Code.gs` | Server: setup, save/load/list, e-mail + PDF, access log. Field list lives in `FIELDS`. |
| `Index.html` | The form (served by `doGet`). |
| `BrandStyles.html` | SRU Brand Kit v1.1 (sru-shell + sru-tech-bg) inlined for Apps Script. |
| `appsscript.json` | Manifest: runs as the deploying account, access limited to the sr.edu.sa domain. |
| `landing/index.html` | ITOC sign-in screen for GitHub Pages, shown before Google's sign-in. |

## Google Sheet (already created)

- **Sheet:** [SRU Website Domain Migration — Responses](https://docs.google.com/spreadsheets/d/1EEqJDoI_uBVHSlLQTulfDOp2uHB7kz45aQfy3ZrcARs/edit) · ID `1EEqJDoI_uBVHSlLQTulfDOp2uHB7kz45aQfy3ZrcARs`
- **Project folder:** [SRU Website Domain Migration (SRU-ICTD-DNS-MIG-01)](https://drive.google.com/drive/folders/1GIdxDuboIR7MozxTdUo1UWF2rkz66JRH)
- **Files folder** (uploads and PDFs): [Files — uploads and PDFs](https://drive.google.com/drive/folders/1mBuyv54VnJUzTmCyua4jUnpkIcAcNBqw) · ID `1mBuyv54VnJUzTmCyua4jUnpkIcAcNBqw`

Both IDs are set in `APP.SHEET_ID` / `APP.FOLDER_ID` in `Code.gs`. The Sheet has four tabs:

- **Responses**: one row per request (reference, status, who/when, every answer, plus a JSON copy used to reopen it)
- **DNS_Records**: one row per DNS record (Type, Host, Value, TTL), linked by reference
- **AccessLog**: Timestamp · Date · Time · Email · Platform · Action · Reference
- **EmailLog**: who sent what to whom, with a link to the PDF
- **Users** (added by `setup()` in v1.4): Email · Name · Organization / Department · Phone · Active · Source · Updated At. Seeded with the six allowed accounts. Add a row to give someone access; set Active to `No` to remove it. Changes apply within 5 minutes.

Uploads and PDFs go into the Files folder, one sub-folder per reference.

## Manual setup (first time only — for automatic updates afterwards see AUTODEPLOY.md)

1. Sign in to Google as the account that will run the app and send the e-mails. **Use `itoc@sr.edu.sa`** so e-mails go out from the ITOC mailbox. The Sheet and folders are owned by m.elmahdy@sr.edu.sa: first share the project folder with itoc@sr.edu.sa as **Editor** (or deploy from m.elmahdy@sr.edu.sa).
2. Go to <https://script.google.com> → **New project** → rename it `SRU Domain Migration Form v2.2`.
3. **Project Settings** → tick **Show "appsscript.json" manifest file in editor**.
4. Paste the files: `Code.gs`, `Logos.gs` (add a script file named `Logos`), and add HTML files named exactly `Index` and `BrandStyles` (paste `Index.html` / `BrandStyles.html`). Replace `appsscript.json` with the one here.
5. Make sure **Services → People API** is listed (the manifest adds it). Select the function **`setup`** → **Run** → approve the permissions (v1.4 asks for directory and contacts read access, used only to fill in Contact details). It connects to the existing Sheet and folder and checks the tabs; the log shows their links.
6. **Deploy → New deployment → Web app**: *Execute as* **Me**, *Who has access* **Anyone within Sulaiman Al Rajhi University** → **Deploy**. Copy the URL (ends with `/exec`).
7. Optional ITOC landing: put `landing/index.html` in a GitHub repo (e.g. `ICTSRU/domain-migration`), (the web app link is already in it), enable Pages, and add the link to the ITOC forms hub.

**Updating later:** edit the code, then **Deploy → Manage deployments → Edit → Version: New version**. The URL stays the same.

## Things to know

- The form is limited to the accounts in the **Users** tab. If the website is managed by an **outside agency**, an SRU staff member fills it in with them, or you e-mail them the request and paste their reply in.
- Direct link to a saved request: `<web app URL>?ref=DNSMIG-2026-0001`.
- To add a question: add the input in `Index.html` (with a `name`) and a matching line in `FIELDS` in `Code.gs`. The Sheet gets the new column on the next save.

## Cover e-mail (short, plain version of the original request)

> **Subject:** Moving the university website to sr.edu.sa — information needed
>
> Hello,
>
> Moving the university website from new.sr.edu.sa to the official domain sr.edu.sa. ICTD manages the university's DNS (hosted with GoDaddy) and will make the switch once a few technical and compliance checks are complete.
>
> **Please provide the information below as per the requirements of the regulatory authorities:**
>
> 1. **Domain & DNS**: confirm both sr.edu.sa and www.sr.edu.sa are added in Netlify, which one should be the main address, and the exact DNS records Netlify shows (type, host, value, TTL).
> 2. **SSL & security**: attach the SSL certificate for sr.edu.sa and www.sr.edu.sa (public certificate only), confirm HTTPS is enforced, and list the protections in place (DDoS, monitoring, logging).
> 3. **Hosting & compliance**: where the site and its data are hosted, stored and backed up, and whether this meets CST, NCA and Saudi data-residency requirements. If it doesn't, the options for hosting inside Saudi Arabia.
> 4. **Migration plan**: university owner access to the hosting account, the proposed date, expected downtime, rollback plan, and confirmation that current features and integrations will keep working.
>
> You can fill everything in here: https://script.google.com/a/macros/sr.edu.sa/s/AKfycbwxhWA899lwyl6me2gFXJEp6VNNlhcpTrbANlbwRezD0durO0Ox5CVF7f3yK7vfHq7l/exec
>
> Once we've reviewed your answers, we'll schedule the DNS change and go-live. The final move depends on these checks passing.
>
> Thank you,
>
> Mohamed ElMahdy, IT Operations Manager, Sulaiman Al Rajhi University
