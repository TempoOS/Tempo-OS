# Putting Tempo OS online (so it works on your iPhone & iPad)

You'll do this **once**, from your Windows computer, in about 10–15 minutes.
At the end you get a link (like `https://tempo-os.onrender.com`) that you open
on your phone and iPad — and your Anthropic key stays safely on the server,
never in the browser.

Two free accounts are involved: **GitHub** (to hold the code) and **Render**
(to run it). Both are free.

---

## Part 1 — Put the code on GitHub

1. Unzip **tempo-os.zip** on your computer (right‑click → Extract All). You'll
   get a folder called `tempo-os` containing `index.html`, `server.js`,
   `package.json`, `render.yaml`, and a few others — all loose files, **no
   sub‑folders**.
2. Go to **https://github.com** and sign in (or click **Sign up** — it's free).
3. Top‑right, click the **+** , then **New repository**.
4. Repository name: `tempo-os`. Leave it **Public**. Click **Create repository**.
5. On the next page, click the link **“uploading an existing file”**.
6. Open the unzipped `tempo-os` folder on your computer. Select **all the files
   inside it** (Ctrl+A) and **drag them onto the GitHub upload box**. They'll
   list out — the important ones to see are `index.html`, `server.js`,
   `package.json`, and `render.yaml`. (Everything is a flat file now — there are
   no folders to trip over.)
7. Click **Commit changes**.

✅ Your code is now on GitHub.

---

## Part 2 — Run it on Render

1. Go to **https://render.com** and click **Get Started** / **Sign up**. Choose
   **“Sign in with GitHub”** — it's the easiest, and lets Render see your repo.
2. In the Render dashboard, click **New +** (top right) → **Web Service**.
3. Find **tempo-os** in the list of your repositories and click **Connect**.
4. Render fills in most settings automatically. Check these:
   - **Runtime:** Node
   - **Build Command:** leave as‑is (blank or `npm install` is fine)
   - **Start Command:** `node server.js`
   - **Instance Type:** **Free**
5. Scroll to **Environment Variables** → **Add Environment Variable**:
   - **Key:** `ANTHROPIC_API_KEY`
   - **Value:** *(paste your key from https://console.anthropic.com/settings/keys)*
6. Click **Create Web Service**. Render builds and starts it — this takes about
   2–3 minutes. When it's done you'll see a green **Live** badge and a URL near
   the top, like **`https://tempo-os.onrender.com`**.

✅ Tempo is online.

---

## Part 3 — Use it on your phone & iPad

1. Open the Render URL in **Safari** on your iPhone/iPad.
2. Tap the **Share** icon → **Add to Home Screen** — now it has an icon and
   opens like a real app.
3. Go through setup once on each device. Your data saves on that device.

---

## Good to know

- **First open after a while is slow.** On Render's free plan the app “sleeps”
  after ~15 minutes of no use, so the *first* visit may take 30–60 seconds to
  wake up. After that it's quick. (Paid plans remove the sleep, if you ever want.)
- **Your key is private.** It lives only in Render's Environment Variables and is
  used by the server. The browser/app never sees it.
- **Updating later.** If I send you a new version, replace the file(s) on GitHub
  (the repo page → the file → pencil icon, or re‑upload), and Render
  auto‑redeploys within a minute.
- **Changing the model.** In Render → your service → Environment, the
  `TEMPO_MODEL` variable controls which Claude model the coach uses
  (default `claude-sonnet-4-6`).

If you get stuck on any step, tell me which screen you're on and what you see —
I'll get you through it.
