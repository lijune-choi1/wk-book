# W+K Portfolio — 3D Book

Interactive 3D flipbook of Li June Choi’s Wieden+Kennedy Creative Residency design portfolio.

**Repo:** [lijune-choi1/wk-book](https://github.com/lijune-choi1/wk-book)

## Run locally

```bash
npm install
npm run dev
```

Open the local URL Vite prints (usually `http://127.0.0.1:5173`).

## Controls

- **Drag** empty space to orbit the book in 3D
- **Click** the book or use **← →** / **Space** to turn pages
- **Esc** or **Close book** to close
- **T** or **Read text** for the page transcript
- On the history-of-the-universe spread, the cosmic background plays and text opens automatically

## Publish

### Option A — Vercel (recommended)

1. Push this repo to GitHub (already set up as `lijune-choi1/wk-book`)
2. Go to [vercel.com](https://vercel.com) → Sign in with GitHub
3. **Add New Project** → import `wk-book` → **Deploy**

### Option B — GitHub Pages

If you use project pages (`https://lijune-choi1.github.io/wk-book/`), set Vite `base: '/wk-book/'` in `vite.config.ts`, then enable Pages from the `dist` build (or use the `gh-pages` action).

## Source

Page images are rendered from `WK.pdf` into `public/pages/`.
