# Website Domain Migration Request — automatic Apps Script update (autodeploy v1.0)

After a **one-time setup (~10 min)**, updating the platform means only: **upload the changed files to GitHub**.
GitHub then pushes them to Apps Script and publishes a new version on the **same /exec link** — no copy-paste, no "Manage deployments".

```
GitHub repo (apps-script/)  ──push──▶  GitHub Action (clasp)  ──▶  Apps Script project + new version (same link)
```

Live web app: https://script.google.com/a/macros/sr.edu.sa/s/AKfycbwxhWA899lwyl6me2gFXJEp6VNNlhcpTrbANlbwRezD0durO0Ox5CVF7f3yK7vfHq7l/exec

## One-time setup

| # | Step | Where |
|---|---|---|
| 1 | Repository: **`ICTSRU/webform`**. (Uploading through the GitHub website skips hidden folders: `.github/workflows/` must be added with git or by creating the file in the web editor.) Ideally make it **private** (private because `Code.gs` lists staff e-mails). Upload the **contents** of this folder, including the hidden `.github/` folder and `.gitignore`. | GitHub |
| 2 | **Apps Script API → ON** for the account that owns the project (already ON if you did this for the SOP platform). | script.google.com/home/usersettings |
| 3 | **`CLASPRC_JSON`**: the whole content of `~/.clasprc.json` from `npx @google/clasp@2.4.2 login` (Windows: `C:\Users\<you>\.clasprc.json`). If you already made it for ICTSRU/SOP with the **same Google account**, reuse the same content. | Your computer |
| 4 | **`SCRIPT_ID`**: Apps Script ▸ ⚙️ Project Settings ▸ IDs ▸ **Script ID** | Apps Script editor |
| 5 | Repo ▸ Settings ▸ Secrets and variables ▸ Actions ▸ **New repository secret** ×2: `CLASPRC_JSON` (step 3) · `SCRIPT_ID` (step 4). The Deployment ID of the live web app is already in the workflow. | GitHub |
| 6 | Actions tab ▸ **Deploy Apps Script** ▸ **Run workflow** → green ✅ = done. The form footer should show the new version. | GitHub |

> Tip: to set `CLASPRC_JSON` once for all ICTSRU platforms, make it an **organization secret** (ICTSRU ▸ Settings ▸ Secrets and variables ▸ Actions) and give these repos access.

## Every update afterwards

Edit or upload the changed files in `apps-script/` → **Commit**. The Action runs within about a minute; its summary shows "Apps Script updated to vX.Y".
Edit code only on GitHub from now on — each push replaces the code in the Apps Script editor.

## Notes

- **Manifest:** this workflow pushes the repo's `appsscript.json` (it holds the People API service and the access settings). If a new version adds a permission (scope), open the Apps Script editor once, run `setup`, and approve — the web app needs the owner's approval for new scopes.
- **Clasp blocked?** If the Workspace admin restricts third-party apps, allow "clasp" (Google Apps Script CLI) in Google Admin ▸ Security ▸ API controls.
- **Security:** `.clasprc.json` gives access to your Apps Script projects. Keep it only in the GitHub secret; delete the local copy if you wish.
- **Rollback:** Apps Script ▸ Deploy ▸ Manage deployments ▸ ✏️ ▸ pick an earlier version (or revert the commit on GitHub and the Action redeploys it).
- The Sheet, Drive folders and the Users tab are not touched by deployments.
