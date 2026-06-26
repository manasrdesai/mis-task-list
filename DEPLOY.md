# MIS Task List — Complete Setup & Deployment Guide

## What you'll end up with
- A free PWA at: `https://YOUR-GITHUB-USERNAME.github.io/mis-task-list/`
- Installable on Android from Chrome (like a real app)
- Google Sheets as your database
- Dark + Light theme
- Gantt chart, dashboard with 8 charts, task list with filters

---

## STEP 1 — Set up Google Apps Script (your backend)

1. Open your Google Sheet:
   https://docs.google.com/spreadsheets/d/1oMy4EsYRPD5Uc99dNjQOeqYupiUf0IbX75SsD39FZ_w

2. Click **Extensions → Apps Script**

3. Delete everything in the editor, then paste the entire contents of `appsscript/Code.gs`

4. Click **Save** (floppy disk icon), name it "MIS Backend"

5. Click **Deploy → New deployment**
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**  ← important!
   - Click **Deploy**

6. **Copy the Web App URL** — it looks like:
   `https://script.google.com/macros/s/XXXXXX/exec`

7. Keep this URL — you need it in Step 3.

---

## STEP 2 — Set up GitHub repository

1. Go to https://github.com and sign in (create account if needed — free)

2. Click **+** → **New repository**
   - Name: `mis-task-list`
   - Public: ✓
   - Click **Create repository**

3. Install Git on your computer if not already:
   https://git-scm.com/download/win

4. Install Node.js (LTS version):
   https://nodejs.org

---

## STEP 3 — Set up the project locally

1. Download the project files (the zip I provided)

2. Open a terminal / command prompt in the `mis-task-list` folder

3. Create a `.env` file in the root folder with this content:
   ```
   REACT_APP_SCRIPT_URL=https://script.google.com/macros/s/PASTE-YOUR-URL-HERE/exec
   ```
   Replace with your actual Apps Script URL from Step 1.

4. Install dependencies:
   ```
   npm install
   ```

5. Test it locally first:
   ```
   npm start
   ```
   Opens at http://localhost:3000 — check it works!

---

## STEP 4 — Deploy to GitHub Pages

1. Open `package.json` and update the `homepage` field:
   ```json
   "homepage": "https://YOUR-GITHUB-USERNAME.github.io/mis-task-list"
   ```

2. Connect to your GitHub repo:
   ```
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/mis-task-list.git
   git push -u origin main
   ```

3. Deploy:
   ```
   npm run deploy
   ```

4. Go to your repo on GitHub → **Settings → Pages**
   - Source: **Deploy from branch**
   - Branch: **gh-pages**
   - Click Save

5. Your app is live in ~2 minutes at:
   `https://YOUR-USERNAME.github.io/mis-task-list/`

---

## STEP 5 — Install on Android as PWA

1. Open Chrome on your Android phone

2. Go to: `https://YOUR-USERNAME.github.io/mis-task-list/`

3. Tap the **3-dot menu** (top right)

4. Tap **"Add to Home screen"** or **"Install app"**

5. Done! It appears on your home screen like a native app.

---

## STEP 6 — Set up your Google Sheet columns

Make sure each tab has these exact headers in Row 1:

### Tasks tab (columns A to K):
```
task_id | task_name | department | category | priority | status | assigned_by | start_date | tags | description | business_impact
```

### Milestones tab (columns A to G):
```
milestone_id | task_id | milestone_name | priority | status | completed_date | notes
```

### Updates tab (columns A to D):
```
update_id | task_id | update_date | update_text
```

### Config tab (your values in rows 2 onwards):
```
department | category | priority | status | assigned_by
```

---

## Updating the app later

Any time you change the code:
```
npm run deploy
```
That's it. Changes live in 2 minutes.

---

## Updating dropdowns

Just edit the `Config` tab in your Google Sheet.
The app reads it fresh every time it loads.

---

## Troubleshooting

**App says "Unknown action" or shows error:**
- Make sure Apps Script is deployed as "Anyone can access"
- Redeploy Apps Script after any code changes (New Deployment, not edit existing)

**Dropdowns are empty:**
- Check your Config tab has headers in Row 1 and values from Row 2

**Data not saving:**
- Check browser console for CORS errors
- Make sure REACT_APP_SCRIPT_URL is correct in .env

---

## Your app URL (fill in after deployment):
`https://________________________.github.io/mis-task-list/`
