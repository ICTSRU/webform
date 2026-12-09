# Changelog — Website Domain Migration Request (SRU-ICTD-DNS-MIG-01)

## v2.5 — 2026-12-09
- Fixed contact details after sign-in (new `PROFILE_OVERRIDES` in `Code.gs`, applied before the Users tab and the directory):
  - f.alaieri@sr.edu.sa → Dr. Fahad Alaieri · Digital Transformation Department · 1340
  - m.elmahdy@sr.edu.sa → Mohamed ElMahdy · ITOC - ICTD · 1410
  - nabounar@sr.edu.sa → Dr. Nasser Abounar · ICTD - CIO · 1400
- The same details are written to the Users tab (Source = "Fixed (Code.gs)") on their next sign-in.
- Version shown as v2.5.

## v2.4 — 2026-12-09
- Mandatory fields now show a **red border** (light red background) until they are filled in: Your name, Organization / department, Email (also while the address is invalid), Where is the website hosted, and the Yes/No choices for domains added to Netlify, hosting inside Saudi Arabia, and owner-level access. The border returns to normal as soon as the field is answered.
- Short note under the intro: "Fields with a red border and * are mandatory" (English and Arabic).
- Red borders are not printed.
- Version shown as v2.4.

## v2.3 — 2026-12-08
- Section 2 (SSL & security): removed the "Attach the SSL certificate" upload field and the "Please attach the SSL certificate…" line. The section now has: HTTPS forced for every visitor?, protections in place, and security notes.
- Sheet column "SSL certificate (attached file)" stays but is no longer filled. Certificates already uploaded stay in their Drive folders.
- Private-key check kept for the supporting-document upload.
- Version shown as v2.3.

## v2.2 — 2026-12-08
- Section 2 (SSL & security): "SSL certificate for both domains? Yes/No" replaced by an **upload field — Attach the SSL certificate** (.crt/.cer/.pem/.p7b or a PDF/screenshot, ≤ 10 MB). Private-key files (.key/.pfx/.p12/.jks) are refused on screen and on the server.
- Removed "Renews automatically?".
- Section 3 (Hosting & compliance): removed "Where are the CDN locations?" (form, Sheet field list, e-mail/PDF summary, cover e-mail). Its old Sheet column stays empty and can be deleted by hand.
- The certificate is saved in the request's Drive folder ("<ref> — SSL certificate — <file>") with its link in the new Sheet column "SSL certificate (attached file)", in the e-mail/PDF summary, and shown on the form when reopened.
- The SSL question is no longer required for Submit (the certificate for sr.edu.sa may only exist after the DNS change).
- Uploads now work per field (SSL certificate + supporting document) instead of a single file.
- Old Sheet columns "SSL certificate for both domains" and "Automatic certificate renewal" stay but are no longer filled; they can be deleted by hand.
- Version shown as v2.2.

## v2.1 — 2026-12-08
- Auto-deploy switched on for **ICTSRU/webform**: added the missing `.github/workflows/deploy-apps-script.yml` (the GitHub web upload had skipped the hidden folder) and `.gitignore`.
- First automatic deployment test: every push to `apps-script/**` now creates a new Apps Script version on the same /exec link, labelled "v<VERSION> · <commit>".
- Version shown as v2.1.

## v2.0 — 2026-12-08
- New **Regulatory references · المرجعية التنظيمية** strip under the intro with the logos supplied by ICTD: National Cybersecurity Authority (NCA), Communications, Space & Technology Commission (CST), Saudi Data & AI Authority (SDAIA), each with a one-line note of what it covers in this form (bilingual). Shown on screen and in print; three across on desktop, stacked on phones.
- E-mail / PDF summary: a highlighted "Regulatory references" line naming the three authorities (text only, since e-mail clients block embedded images).
- Logos placed in the page content, not in the university header, so the form stays clearly an SRU/ICTD form.
- Version shown as v2.0.

## v1.9 — 2026-12-08
- **Automatic deployment**: GitHub Actions workflow `.github/workflows/deploy-apps-script.yml` (same pattern as ICTSRU/SOP autodeploy v1.3). Every push that changes `apps-script/**` pushes the code with clasp and moves the existing web-app deployment to a new version — the /exec link stays the same. Manual "Run workflow" also available.
- Repo layout: Apps Script files moved into `apps-script/`; added AUTODEPLOY.md (one-time setup) and .gitignore.
- Deployment ID of the live web app is pre-filled; only `CLASPRC_JSON` and `SCRIPT_ID` secrets are needed.
- Version shown as v1.9.

## v1.8 — 2026-12-08
- Fixed: ITOC logo not showing on the "Access restricted" page. All three logos (SRU, ICTD, ITOC) are now embedded in the app (new `Logos.gs`) and in the landing page, so they show even when the brand kit links can't be reached.
- ITOC logo updated from the official ITOC.png (background made transparent); 56 px on the access page.
- Version shown as v1.8.

## v1.7 — 2026-12-08
- Intro corrected: the regulatory reference now applies to filling in the form — highlighted "Please fill in the information below as per the requirements of the regulatory authorities" / «يرجى تعبئة المعلومات أدناه وفقًا لمتطلبات الجهات التنظيمية» (plural: authorities / الجهات). The opening line is now simply "Moving the university website from new.sr.edu.sa to the official address sr.edu.sa."
- Cover e-mail in README updated to match.
- Version shown as v1.7.

## v1.6 — 2026-12-08
- Intro text: now opens with "Moving the university website from new.sr.edu.sa to the official address sr.edu.sa is required as per the Regulatory Authority" (no more "We're moving…"); the regulatory phrase is highlighted, in English and Arabic («وفقًا لمتطلبات الجهة التنظيمية»), and stays highlighted when printed.
- Cover e-mail in README updated to match.
- Version shown as v1.6.

## v1.5 — 2026-12-08
- **Submit now sends an e-mail**: to the signed-in person, CC itoc@sr.edu.sa, m.elmahdy@sr.edu.sa, nabounar@sr.edu.sa, f.alaieri@sr.edu.sa and n.nawaz@sr.edu.sa (no duplicates if the sender is on the list).
- The e-mail has who submitted it and when, a direct link to open the request, the full answers, and the PDF attached; the PDF is kept in Drive and the send is logged in EmailLog.
- Subject "Submitted: …" the first time, "Updated: …" when an already-submitted request is submitted again.
- Banner after a successful Submit: "Submit complete and Sent By Email".
- If the e-mail fails, the request is still saved and the screen says the e-mail could not be sent.
- The Email button and Submit share one sending routine (`sendSummary_`). Copy list is `SUBMIT_NOTIFY_CC` in `Code.gs`.
- Version shown as v1.5.

## v1.4 — 2026-12-08
- Sign-in limited to six named accounts: m.elmahdy, nabounar, f.alaieri, am.alhumaid, n.nawaz, m.saleh (@sr.edu.sa). Others get a branded "Access restricted" page; refused attempts are logged to AccessLog as "Denied".
- New **Users** tab (created and seeded by `setup()`): manage who has access from the Sheet, no code change needed.
- Contact details fill in automatically after sign-in (name, organization/department, email, phone) from the Users tab → Google Workspace directory → contacts; results are saved to the Users tab for next time. Only empty boxes are filled, and saved requests are never overwritten.
- Manifest: People API advanced service + directory/contacts read-only scopes. Run `setup()` once to re-approve.
- Version shown as v1.4.

## v1.3 — 2026-12-08
- Section 1 (Domain & DNS): removed the "Why is that the better choice?" question and the "permanent (301) redirect from new.sr.edu.sa" question, from the form, the Sheet field list, the e-mail/PDF summary and the cover e-mail.
- The two existing columns in the Responses tab stay but are no longer filled; they can be deleted by hand.
- Version shown as v1.3.

## v1.2 — 2026-12-08
- Web app deployed; its link is now in the ITOC landing page (Sign in button), the README and the cover e-mail.
- Version shown as v1.2. When updating the code in Apps Script, use **Manage deployments → Edit → New version** so this link stays the same.

## v1.1 — 2026-12-08
- Google Sheet and Drive folders created in Drive: project folder, Responses sheet (Responses, DNS_Records, AccessLog, EmailLog tabs with purple headers), and a Files folder.
- `Code.gs`: new `APP.SHEET_ID` and `APP.FOLDER_ID` so the app uses them directly; `setup()` now links and checks them instead of creating new ones (still creates new ones if the IDs are cleared).
- Version shown as v1.1 on the form, footer and landing page; README lists the Sheet and folder links.

## v1.0 — 2026-12-08
- First release.
- Request text rewritten in plain language and shortened: contact details plus four sections (Domain & DNS, SSL & security, Hosting & compliance, Migration plan) and an internal ICTD review section. Section titles in English and Arabic.
- Google Apps Script web app with a Google Sheet backend: Responses, DNS_Records, AccessLog and EmailLog tabs, created by `setup()` or on first visit.
- Save draft, Submit (with required-field checks), Open saved by reference or from the recent list, direct links with `?ref=`.
- Print / PDF with an A4 print layout.
- Email: HTML summary with PDF attached, default CC itoc@sr.edu.sa, PDF copy kept in Drive, every send logged.
- Supporting document upload (≤ 10 MB) to a Drive folder per reference.
- Access limited to @sr.edu.sa; every visit logged (date, time, email) for the ITOC Access Monitor.
- SRU Brand Kit v1.1 (brand bar, SRU Tech Background · Network, ITOC footer) inlined; ITOC landing page for GitHub Pages.
