# Soul by Isra — Deploy Package

This package contains a simple React frontend and a Node/Express backend scaffold to host your "Soul by Isra" Reel & Short Maker.

Contact email: soul199604@gmail.com

## What's inside
- frontend/ : React single-file component (src/SoulReelGenerator.jsx)
- server/ : Node/Express backend with endpoints:
  - POST /api/generateScript
  - POST /api/generateAssets
  - GET  /api/analytics/recent
- server/Dockerfile : Dockerfile for the backend
- .env.example : example environment variables

## .env.example
Create a `.env` file in `server/` with these variables (do NOT commit your real keys):
```
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
ELEVENLABS_API_KEY=...
MONGO_URI=mongodb+srv://...
MONGO_DB=souldb
SAMPLE_ZIP_URL=
SAMPLE_PREVIEW_URL=
PORT=5000
```

## Deploy to Railway (recommended — simple)
1. Sign up / log in to https://railway.app and create a new project using **Deploy from GitHub** or **Start from template**.
2. Push this repo to GitHub (or upload files) and connect the repo in Railway.
3. In Railway, set environment variables (OPENAI_API_KEY, MONGO_URI, etc.) in the project settings.
4. Deploy — Railway will run `npm install` and start the server on the port Railway assigns. Use the provided domain (e.g., https://your-app.up.railway.app).
5. Point your frontend requests to the backend (same origin if you deploy both together).

## Notes & Next steps
- The backend currently uses the OpenAI API if `OPENAI_API_KEY` is present. For TTS, image generation, and video assembly integrate ElevenLabs (TTS), OpenAI Images or Stability (images), and FFmpeg (video assembly) on the server.
- For Instagram direct uploads, you must use the Facebook Graph API and an Instagram Business account. That flow requires an app review to publish at scale.
- I did not include any API keys. Add them in `.env` before deploying.
- If you want, I can prepare a GitHub repo and push this exact code there for you, then link Railway to it — tell me if you want that.

---
