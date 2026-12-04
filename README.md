# Fliqlo — Split-Flap Clock & Focus Timer

A beautiful split-flap (flip-clock) style clock with focus timer, stopwatch, and offline lo-fi audio stations.

This is a **static** version ready for **GitHub Pages**.

## Live Demo

After enabling GitHub Pages, your site will be available at:

`https://YOUR_USERNAME.github.io/YOUR_REPO/`

## Features

- Classic split-flap / flip-clock animation
- Clock / Focus Timer / Stopwatch modes
- Multiple color themes (dark & light surfaces)
- Optional seconds display
- Offline-synthesized lo-fi focus stations (Web Audio)
- Fully works offline after first load (except Google Fonts)

## How to publish on GitHub Pages

1. Create a new repository on GitHub
2. Upload **all files** in this folder (`index.html`, `fliqlo.css`, `engine.js`, `favicon.svg`)
3. Go to **Settings → Pages**
4. Under **Source**, choose **Deploy from a branch**
5. Select branch `main` (or `master`) and folder `/ (root)`
6. Click Save

Your site will be live in about a minute.

## Local preview

Just open `index.html` in a browser, or use a simple local server:

```bash
npx serve .
# or
python3 -m http.server 8080
```

## Files

| File | Description |
|------|-------------|
| `index.html` | Main page |
| `fliqlo.css` | All clock styles & animations |
| `engine.js`  | Clock logic + audio engine |
| `favicon.svg`| Site icon |

---

Originally built with Grok App Builder. Static version extracted for easy GitHub Pages hosting.
