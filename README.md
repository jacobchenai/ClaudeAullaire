# Aullaire

Marketing site for Aullaire, a boutique AI advisory firm. Single page, static HTML, CSS, and JavaScript with a neoclassical editorial design.

## Stack

- Plain HTML, CSS, and JavaScript. No build step and no framework.
- GSAP and ScrollTrigger for the scroll animations, and Lenis for smooth scrolling, all loaded from a CDN.
- Fonts from Google Fonts: Playfair Display, Marcellus, and Archivo.
- Artwork lives in `assets/`.

## Run it locally

Open `index.html` directly in a browser, or serve the folder with any static server:

```
npx http-server . -p 8137
```

Then visit `http://localhost:8137`.

## Deploy

The site is fully static, so it can be hosted on GitHub Pages, Netlify, Vercel, or any static host. Point the host at the repository root.

## Files

- `index.html` - page markup and all copy.
- `style.css` - the full design system, layout, and responsive rules.
- `script.js` - the menu, the Q&A, and the GSAP scroll animations.
- `assets/` - the crest, wordmark, underline, and paintings.
