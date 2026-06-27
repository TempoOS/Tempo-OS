# Tempo OS — A Golfer's Operating System

A daily + weekly golf training operating system. Tempo plans your week around
the days you play, reads your daily readiness ("Golf Battery"), and gives you
one clear decision each day: what to do, how much, and when to recover.

The **AI Coach** tab is powered by Claude through a tiny backend proxy so your
Anthropic API key stays on the server and is never exposed in the browser.

---

## Quick start

You need **Node.js 18 or newer** (`node -v` to check). There are **no
dependencies to install** — the server uses only Node's built-in modules.

```bash
# 1. Add your key
cp .env.example .env
#    then open .env and paste your Anthropic API key

# 2. Run it
npm start          # (or: node server.js)

# 3. Open the app
#    http://localhost:3000
```

That's it. The AI Coach activates automatically once the server is running.

> On Windows, use `copy .env.example .env` instead of `cp`.

Get an Anthropic API key at https://console.anthropic.com/settings/keys

---

## How the proxy works

```
Browser (the app)  ──POST /api/coach──►  This server  ──x-api-key──►  Anthropic
   no key ever                          (holds the key)               api.anthropic.com
```

- The browser sends only the conversation + a system prompt (your profile,
  this week's plan, today's battery) to `/api/coach`.
- The server attaches your `ANTHROPIC_API_KEY` (from `.env`) and forwards the
  request to Anthropic, then returns just the reply text.
- Your key never leaves the server, and there are no browser CORS problems.

### Endpoints

| Method | Path           | Purpose                                   |
|--------|----------------|-------------------------------------------|
| GET    | `/`            | Serves the Tempo OS app                   |
| POST   | `/api/coach`   | `{ system, messages, model? }` → `{ text }` |
| GET    | `/api/health`  | `{ ok, keyConfigured, model }`            |

---

## Using the app without the server

The Tempo app is a single file (`public/index.html`). Everything **except** the
AI Coach works offline — open the file directly in a browser and your profile,
weekly plans, and check-ins save in that browser. The AI Coach tab will show
setup instructions until you run the server and open the app at
`http://localhost:3000`.

---

## Configuration (.env)

| Variable             | Default                     | Notes                                  |
|----------------------|-----------------------------|----------------------------------------|
| `ANTHROPIC_API_KEY`  | —                           | **Required.** Your Anthropic key.      |
| `TEMPO_MODEL`        | `claude-sonnet-4-6`  | Any model your key can access.         |
| `PORT`               | `3000`                      | Server port.                           |
| `TEMPO_MAX_TOKENS`   | `1024`                      | Max tokens per coach reply.            |

---

## Deploying

Any Node host works (Render, Railway, Fly.io, a VPS, etc.):

1. Deploy this folder.
2. Set `ANTHROPIC_API_KEY` (and optionally `TEMPO_MODEL`) as environment
   variables in the host's dashboard — **do not** commit your `.env`.
3. Start command: `npm start`.

For production you may also want rate limiting and simple auth on `/api/coach`
so only your app can call it.
